export const icon = (name) => `<ha-icon icon="mdi:${name}"></ha-icon>`;
export const action = (id, glyph, text, hide = false) =>
  `<button type="button" data-do="${id}" aria-label="${escapeText(text)}">${icon(glyph)}${hide ? "" : `<span>${escapeText(text)}</span>`}</button>`;
const scenes = new Map();
export class InventoryCard extends HTMLElement {
  static getStubConfig() {
    return {};
  }
  static getConfigElement() {
    return document.createElement("home-inventory-card-editor");
  }
  constructor() {
    super();
    this.path = [];
    this.query = "";
    this.items = [];
    this.config = {};
    this.attachShadow({ mode: "open" }).innerHTML =
      `<style>${inventoryStyle}</style><ha-card></ha-card><dialog></dialog>`;
    this.card = this.shadowRoot.querySelector("ha-card");
    this.dialog = this.shadowRoot.querySelector("dialog");
    this.shadowRoot.addEventListener("click", (event) =>
      this.clickAction(event.target.closest("[data-do]")?.dataset.do, event),
    );
    this.card.oninput = (e) => {
      if (e.target.type === "search") {
        this.query = e.target.value;
        this.draw();
      }
    };
    this.outside = (e) => {
      if (this.mini && this.expanded && !this.dialog.open && !e.composedPath().includes(this)) {
        this.expanded = false;
        this.dialog.close();
        this.draw();
      }
    };
  }
  setConfig(config) {
    this.config = config;
    this._content = null;
    this.draw();
  }
  get hass() {
    return this._hass;
  }
  set hass(value) {
    const changed =
      this._hass?.connection !== value.connection ||
      this.user !== value.user?.id ||
      this.admin !== value.user?.is_admin;
    this._hass = value;
    this.user = value.user?.id;
    this.admin = value.user?.is_admin;
    if (changed) {
      this.stop();
      this.start();
    }
    const state = [value.language, value.themes?.darkMode, this.admin].join(":");
    if (state !== this.state || changed) {
      this.state = state;
      this.draw();
    }
  }
  connectedCallback() {
    this.start();
    document.addEventListener("click", this.outside);
    this.draw();
  }
  disconnectedCallback() {
    document.removeEventListener("click", this.outside);
    this.stop();
    this.expanded = false;
    this.draw();
  }
  stop() {
    this.token = null;
    this.unsub?.();
    this.unsub = null;
    this.dialog.close();
    this.dialog.replaceChildren();
    this.rows = [];
    this.items = [];
    this.path = [];
    this.query = "";
    this.revision = null;
    this.error = false;
  }
  start() {
    if (!this.isConnected || !this.admin || this.token) return;
    const token = {};
    this.token = token;
    this.hass.connection
      .subscribeMessage(
        (data) => {
          if (this.token !== token) return;
          this.error = data.revision < 0;
          this.items = data.items;
          this.revision = data.revision;
          if (this.error) this.dialog.close();
          this.draw();
        },
        { type: "home_inventory/watch" },
      )
      .then((fn) => {
        if (this.token === token) this.unsub = fn;
        else fn();
      })
      .catch(() => {
        if (this.token === token) {
          this.error = true;
          this.draw();
        }
      });
  }
  get t() {
    return messages(this.hass);
  }
  draw() {
    if (!this.hass) return;
    const t = this.t,
      mini = this.mini && !this.expanded;
    const night =
      this.config.illustration_theme === "night" ||
      (!["night", "day"].includes(this.config.illustration_theme) && !!this.hass.themes?.darkMode);
    this.card.classList.toggle("night", night);
    if (!scenes.has(night)) scenes.set(night, scene("inv", night));
    const total = this.items.reduce((sum, row) => sum + row.quantity, 0);
    const sub = !this.admin
      ? t.admin
      : this.error
        ? t.error
        : this.path.join(" › ") || t.room + " · " + new Set(this.items.map((r) => r.room.toLowerCase())).size;
    const label = escapeText(mini ? t.show_full : t.show_compact);
    const detail = this.mini
      ? `<button type="button" class="detail" data-do="toggle" title="${label}" aria-label="${label}" aria-expanded="${this.expanded ? "true" : "false"}">${icon(mini ? "arrow-expand" : "arrow-collapse")}</button>`
      : "";
    const count = `<em>${this.admin ? "× " + total : "—"}</em>`;
    const header = `<header>${scenes.get(night)}<i>${icon("package-variant-closed")}</i>
      <div><b>${escapeText(this.config.title || t.title)}</b><small title="${escapeText(sub)}">${escapeText(sub)}</small>${this.mini ? count : ""}</div>
      ${this.mini ? detail : `<aside>${count}</aside>`}</header>`;
    let body = "";
    if (!mini && this.admin) {
      this.rows = rowsFor(this.items, this.path, this.query);
      const tiles = this.rows
        .map((r, index) => {
          const desc = r.key ? levels.map((k) => r[k]).join(" · ") : t.box + " · " + r.locations.size;
          const glyph = r.key
            ? r.photo
              ? "image-outline"
              : "package-variant"
            : ["home-outline", "cupboard-outline", "archive-outline"][this.path.length];
          return `<button class="row" data-do="row:${index}"><i>${icon(glyph)}</i><span><b>${escapeText(r.name)}</b><small>${escapeText(desc)}</small></span><em>× ${r.quantity}</em>${icon("chevron-right")}</button>`;
        })
        .join("");
      const label =
        this.path.length === 3 && this.rows.length && !this.query ? action("label", "qrcode", t.label) : "";
      body = `<main><nav>${this.path.length ? action("back", "arrow-left", t.back, true) : ""}<input type="search" aria-label="${t.search}" placeholder="${t.search}" value="${escapeText(this.query)}">${action("scan", "qrcode-scan", t.scan)}<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" hidden></nav><output></output><section>${tiles || (this.revision == null ? "…" : t.empty)}</section><footer>${this.error ? action("refresh", "refresh", t.refresh) : action("add", "plus-circle-outline", t.add) + label}</footer></main>`;
    }
    this._fill(header + body);
  }
  _fill(html) {
    if (html === this._content) return;
    const active = this.shadowRoot.activeElement;
    const scroll = this.card.querySelector("section")?.scrollTop || 0;
    const start = active?.selectionStart,
      end = active?.selectionEnd;
    this.card.innerHTML = html;
    this._content = html;
    const section = this.card.querySelector("section");
    if (section) section.scrollTop = scroll;
    if (active?.type === "search") {
      const input = this.card.querySelector("input");
      input?.focus({ preventScroll: true });
      input?.setSelectionRange(start, end);
    }
    const file = this.card.querySelector('[type="file"]');
    if (file)
      file.onchange = async () => {
        const token = this.token;
        try {
          const path = await scanBox(file.files[0], this.items);
          if (token !== this.token) return;
          this.path = path;
          this.query = "";
          this.draw();
        } catch {
          this.fail();
        } finally {
          file.value = "";
        }
      };
  }
  fail() {
    const out = (this.dialog.open ? this.dialog : this.card).querySelector("output");
    if (out) out.textContent = this.t.error;
    this._content = null;
  }
  async clickAction(id, event) {
    if (!id) return;
    if (id === "toggle") {
      event?.stopPropagation();
      this.expanded = !this.expanded;
      this.draw();
      if (event?.detail === 0) this.card.querySelector(".detail")?.focus({ preventScroll: true });
      return;
    }
    if (!this.admin) return;
    if (id === "cancel") {
      this.dialog.close();
      return;
    }
    if (id === "refresh") {
      this.stop();
      this.start();
    }
    if (id === "scan") this.card.querySelector('[type="file"]').click();
    if (id === "back") {
      this.path.pop();
      this.query = "";
    }
    if (id === "add") this.edit({});
    if (id.startsWith("row:")) {
      const row = this.rows[Number(id.slice(4))];
      if (row.key) this.edit(row);
      else this.path.push(row.name);
    }
    if (id === "label") {
      const token = this.token;
      try {
        const src = await makeLabel(this.rows[0].label);
        if (this.token !== token) return;
        this.open(
          `<b>${escapeText(this.path.join(" › "))}</b><img alt="QR" src="${escapeText(src)}"><footer>${action("print", "printer", this.t.print)}${action("cancel", "close", this.t.cancel)}</footer>`,
          true,
        );
      } catch {
        this.fail();
      }
    }
    if (id === "print") {
      const page = window.open("", "_blank");
      if (!page) {
        this.fail();
        return;
      }
      page.opener = null;
      const image = this.dialog.querySelector("img").cloneNode();
      page.document.body.append(this.dialog.querySelector("b").cloneNode(true), image);
      image.style.display = "block";
      await image.decode();
      page.print();
    }
    this.draw();
  }
  open(html, center = false) {
    this.dialog.innerHTML = html;
    this.dialog.style.marginTop = center
      ? "auto"
      : Math.max(8, Math.min(innerHeight * 0.2, this.card.getBoundingClientRect().top)) + "px";
    this.dialog.showModal();
  }
  edit(row) {
    const t = this.t,
      revision = this.revision;
    const fields = ["name", ...levels, "quantity"]
      .map((k) => {
        const value = row[k] ?? (k === "quantity" ? 1 : this.path[levels.indexOf(k)] || "");
        return `<label>${t[k]}<input name="${k}" required ${k === "quantity" ? 'type="number" min="1" max="9999"' : 'maxlength="80"'} value="${escapeText(value)}"></label>`;
      })
      .join("");
    this.open(
      `<form>${fields}<label>${t.photo}<input type="file" name="file" accept="image/jpeg,image/png,image/webp"></label>${row.photo ? `<img alt=""><label><input name="remove" type="checkbox">${t.remove}</label>` : ""}<output></output><footer><button>${t.save}</button>${action("cancel", "close", t.cancel)}</footer>${row.key ? `<button class="warn" type="button">${t.delete}</button>` : ""}</form>`,
    );
    const form = this.dialog.querySelector("form");
    const request = { type: "home_inventory/change", revision };
    if (row.key) request.key = row.key;
    if (row.photo)
      this.hass
        .callWS({ type: "home_inventory/photo", key: row.key })
        .then((data) => {
          if (data && form.isConnected) form.querySelector("img").src = "data:image/jpeg;base64," + data;
        })
        .catch(() => this.fail());
    const submit = async (remove) => {
      if (form.busy) return;
      form.busy = true;
      try {
        const msg = { ...request };
        if (!remove) {
          const data = new FormData(form);
          const fields = Object.fromEntries(["name", ...levels].map((k) => [k, data.get(k).trim()]));
          fields.quantity = Number(data.get("quantity"));
          if (data.has("remove")) fields.photo = "";
          if (data.get("file").size) {
            const canvas = await imageCanvas(data.get("file"), 360);
            fields.photo = canvas.toDataURL("image/jpeg", 0.7).split(",")[1];
          }
          msg.fields = fields;
        }
        if (!this.dialog.open || !form.isConnected) return;
        await this.hass.callWS(msg);
        if (form.isConnected) this.dialog.close();
      } catch (err) {
        form.querySelector("output").textContent = err.code === "stale" ? t.refresh : t.error;
      } finally {
        form.busy = false;
      }
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      submit(false);
    };
    const del = form.querySelector(".warn");
    if (del)
      del.onclick = () => {
        if (window.confirm(t.delete + " · " + row.name + "?")) submit(true);
      };
  }
}
export class InventoryMini extends InventoryCard {
  mini = true;
}

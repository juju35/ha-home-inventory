export class InventoryEditor extends HTMLElement {
  setConfig(config) {
    this.config = config;
    this.render();
  }
  set hass(value) {
    this._hass = value;
    this.render();
  }
  render() {
    if (!this.config || !this._hass) return;
    const t = messages(this._hass);
    const html = `<label>${t.heading}<input name="title" value="${escapeText(this.config.title)}"></label><label>${t.theme}<select name="illustration_theme">${["auto", "day", "night"].map((k) => `<option value="${k}" ${this.config.illustration_theme === k ? "selected" : ""}>${t[k]}</option>`).join("")}</select></label><label class="check"><input type="checkbox" name="animations" ${this.config.animations === false ? "" : "checked"}>${t.animations}</label>`;
    if (html === this.content) return;
    this.content = html;
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>label{display:grid;gap:6px;margin:12px 0}input,select{padding:10px;font:inherit;color:inherit;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:10px}.check{display:flex;align-items:center}</style>${html}`;
    root.addEventListener("change", this.update);
  }
  update = (e) => {
    const { name, type, checked, value } = e.target;
    this.config = { ...this.config, [name]: type === "checkbox" ? checked : value };
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }),
    );
  };
}
for (const [tag, ctor] of [
  ["home-inventory-card-editor", InventoryEditor],
  ["home-inventory-card", InventoryCard],
  ["home-inventory-mini-card", InventoryMini],
]) {
  if (customElements.get(tag)) continue;
  pickerDefine(tag, ctor);
  if (ctor !== InventoryEditor)
    (window.customCards ??= []).push({
      type: tag,
      name: ctor === InventoryMini ? "Home Inventory Mini" : "Home Inventory",
      description: "Find an item by room, cupboard and box, with photos and QR labels.",
      preview: true,
      documentationURL: "https://github.com/juju35/ha-home-inventory",
    });
}
console.info(`%c HA-HOME-INVENTORY %c v${HOME_INVENTORY_CARD_VERSION} `, "background:#2563eb;color:#fff;font-weight:700", "");

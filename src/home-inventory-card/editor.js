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
    const html = `<label>${t.heading}<input name="title" value="${escapeText(this.config.title)}"></label><label>${t.theme}<select name="illustration_theme">${["auto", "day", "night"].map((k) => `<option value="${k}" ${this.config.illustration_theme === k ? "selected" : ""}>${t[k]}</option>`).join("")}</select></label>`;
    if (html === this.content) return;
    this.content = html;
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>label{display:grid;gap:6px;margin:12px 0}input,select{padding:10px;font:inherit;color:inherit;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:10px}</style>${html}`;
    root.addEventListener("change", this.update);
  }
  update = (e) => {
    this.config = { ...this.config, [e.target.name]: e.target.value };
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
      preview: true,
    });
}

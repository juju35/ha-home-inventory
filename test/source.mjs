import vm from "node:vm";
import { readFileSync } from "node:fs";
export const code = readFileSync("custom_components/home_inventory/frontend/home-inventory-card.js", "utf8");
export function load() {
  const registry = new Map();
  const context = {
    window: {},
    HTMLElement: class {},
    customElements: { get: (key) => registry.get(key), define: (key, value) => registry.set(key, value) },
  };
  vm.runInNewContext(
    code + "\nthis.api={InventoryMessages,InventoryCard,InventoryMini,inventoryStyle,rowsFor,scene,escapeText};",
    context,
  );
  return { ...context.api, registry, cards: context.window.customCards };
}

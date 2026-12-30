export const levels = ["room", "cupboard", "box"];
export const escapeText = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
export function messages(hass) {
  const lang = hass?.language || "en";
  return InventoryMessages[lang] || InventoryMessages[lang.split("-")[0]] || InventoryMessages.en;
}
export function rowsFor(items, path, query) {
  const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const needle = fold(query.trim());
  const rows = items.filter((row) =>
    needle
      ? [row.name, ...levels.map((k) => row[k])].some((v) => fold(v).includes(needle))
      : path.every((value, i) => value.toLowerCase() === row[levels[i]].toLowerCase()),
  );
  const field = levels[path.length];
  if (needle || !field) return rows;
  const groups = new Map();
  for (const row of rows) {
    const name = row[field],
      key = name.toLowerCase();
    if (!groups.has(key)) groups.set(key, { name, quantity: 0, locations: new Set() });
    const group = groups.get(key);
    group.quantity += row.quantity;
    group.locations.add(row.label);
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function imageCanvas(file, limit) {
  if (!file || file.size > 8 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw Error("image");
  const source = await createImageBitmap(file);
  const scale = Math.min(1, limit / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  source.close();
  return canvas;
}
export async function scanBox(file, items) {
  const canvas = await imageCanvas(file, 1400);
  const { default: decode } = await import(`/home_inventory_static/scan.mjs?v=${HOME_INVENTORY_CARD_VERSION}`);
  const { width, height } = canvas;
  const qr = decode(canvas.getContext("2d").getImageData(0, 0, width, height).data, width, height);
  const match = items.find((r) => qr?.data === "home-inventory:" + r.label);
  if (!match) throw Error("box");
  return levels.map((k) => match[k]);
}
export async function makeLabel(label) {
  const { default: encode } = await import(`/home_inventory_static/label.mjs?v=${HOME_INVENTORY_CARD_VERSION}`);
  const qr = encode(0, "M");
  qr.addData("home-inventory:" + label);
  qr.make();
  return qr.createDataURL(7, 28);
}

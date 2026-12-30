import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "./source.mjs";
const { cards, registry, InventoryMessages, InventoryCard, rowsFor, escapeText, inventoryStyle, scene } = load();

test("full and mini offer a preview and an editor", () => {
  assert.equal(cards.length, 2);
  for (const card of cards) {
    assert.ok(card.preview);
    assert.ok(registry.get(card.type).getStubConfig());
    assert.equal(typeof registry.get(card.type).getConfigElement, "function");
  }
  assert.ok(registry.has("home-inventory-card-editor"));
});
test("22 complete translations", () => {
  assert.equal(Object.keys(InventoryMessages).length, 22);
  for (const dict of Object.values(InventoryMessages)) {
    assert.deepEqual(Object.keys(dict), Object.keys(InventoryMessages.en));
    assert.ok(Object.values(dict).every(Boolean));
  }
});
test("search across every box and isolate repeated names", () => {
  const rows = ["Garage", "Desk"].map((room, i) => ({
    name: "Câble",
    box: "A",
    room,
    cupboard: "North",
    quantity: 2,
    key: String(i),
  }));
  assert.equal(rowsFor(rows, [], "cable").length, 2);
  assert.equal(rowsFor(rows, ["garage", "North", "A"], "")[0].key, "0");
  assert.equal(rowsFor(rows, [], "desk")[0].key, "1");
  assert.ok(!escapeText('<img src="x">').includes("<"));
});
test("redraw and scroll: retain ha-card and skip unchanged markup", () => {
  let writes = 0;
  const section = { scrollTop: 205 };
  const card = {
    querySelector: (s) => (s === "section" ? section : null),
    set innerHTML(_value) {
      writes++;
      section.scrollTop = 0;
    },
  };
  const ctx = { card, shadowRoot: {} };
  for (let i = 0; i < 100; i++) InventoryCard.prototype._fill.call(ctx, "same");
  assert.equal(writes, 1);
  assert.equal(section.scrollTop, 205);
});
test("charter, pill, day and night", () => {
  assert.match(inventoryStyle, /border-radius:10px/);
  assert.match(inventoryStyle, /border:1px solid var\(--line\)/);
  assert.match(inventoryStyle, /background:transparent/);
  assert.match(inventoryStyle, /var\(--blue\) 8%/);
  assert.match(inventoryStyle, /font:600 13px/);
  assert.notEqual(scene("a", true), scene("a", false));
});
test("all language files survive splitting", async () => {
  const { execFileSync } = await import("node:child_process");
  const report = execFileSync(process.execPath, ["scripts/split-frontend.mjs", "--check"], { encoding: "utf8" });
  assert.match(report, /21 language files/);
});

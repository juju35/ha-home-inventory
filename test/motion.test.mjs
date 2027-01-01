import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./source.mjs";

const { inventoryStyle: css, scene } = load();

test("only transforms and opacities move, never against the reduced motion setting", () => {
  const frames = [...css.matchAll(/@keyframes [\w-]+\s*\{((?:[^{}]*\{[^{}]*\})*)/g)].map((m) => m[1]);
  assert.ok(frames.length);
  for (const body of frames) for (const [, name] of body.matchAll(/[{;]\s*([\w-]+):/g)) assert.match(name, /^(transform|opacity)$/);
  const at = css.search(/@media ?\(prefers-reduced-motion: ?no-preference\)/);
  const end = css.indexOf("\n}", at);
  assert.doesNotMatch(css.slice(0, at) + css.slice(end), /animation(-delay)?:/);
});

test("each box of the drawing can come out", () => {
  const drawn = [...scene("t", false).matchAll(/class="box b-(\w+)"/g)].map((m) => m[1]);
  assert.equal(drawn.length, 5);
  for (const label of drawn) assert.ok(css.includes(`.out-${label} .b-${label}`), label);
});

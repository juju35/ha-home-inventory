// In a browser: what a large inventory costs, and where the list, the page and the keyboard are after each action.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { code } from "./source.mjs";

const open = async (browser, tag) => {
  const page = await browser.newPage({ viewport: { width: 420, height: 800 } });
  await page.setContent("<style>body{margin:0;overflow-anchor:none}ha-icon{display:inline-block;width:24px;height:24px}</style>");
  await page.evaluate(() => {
    // Like the real one, it renders its slot a moment after it is created.
    class Card extends HTMLElement {
      constructor() {
        super();
        const root = this.attachShadow({ mode: "open" });
        queueMicrotask(() => root.append(document.createElement("slot")));
      }
    }
    customElements.define("ha-card", Card);
    window.items = Array.from({ length: 900 }, (_, i) => ({
      key: `k${i}`, name: `Cable ${i}`, room: `Room ${i % 90}`, cupboard: `Shelf ${i % 7}`, box: "A", quantity: 1, label: `l${i}`, photo: false,
    }));
    window.subscriptions = [];
    window.listeners = new Set();
    window.answer = () => ({ revision: 1, items: window.items });
    window.connection = {
      addEventListener: (_, fn) => window.listeners.add(fn),
      removeEventListener: (_, fn) => window.listeners.delete(fn),
      subscribeMessage: async (send, message, options) => {
        window.subscriptions.push(options);
        window.send = send;
        send(window.answer());
        return async () => {
          throw Error("not found");
        };
      },
    };
  });
  await page.addScriptTag({ content: code });
  await page.evaluate((name) => {
    window.card = document.createElement(name);
    window.card.setConfig({});
    window.card.hass = { language: "en", themes: {}, user: { id: "a", is_admin: true }, connection: window.connection };
    document.body.append(window.card);
    window.root = window.card.shadowRoot;
    window.wait = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms));
  }, tag);
  return page;
};

test("a large inventory: rows by parts, search, place and focus", async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
  try {
    const page = await open(browser, "home-inventory-card");
    const rows = () => page.evaluate(() => window.root.querySelectorAll(".row").length);
    assert.equal(await rows(), 60);
    await page.evaluate(() => {
      window.root.querySelector("section").scrollTop = 99999;
    });
    await page.waitForFunction(() => window.root.querySelectorAll(".row").length === 90);
    assert.ok(await page.evaluate(() => window.root.querySelector("section").scrollTop > 1000));

    // Entering a room starts at the top of its list, and the pill counts what is there.
    await page.evaluate(() => window.root.querySelectorAll(".row")[70].click());
    assert.equal(await page.evaluate(() => window.root.querySelector("section").scrollTop), 0);
    assert.equal(await page.locator("header em").textContent(), "× 10");

    // The search field is never written again while it is typed in.
    await page.evaluate(() => {
      window.field = window.root.querySelector("[type=search]");
    });
    await page.locator("[type=search]").pressSequentially("cable");
    assert.ok(await page.evaluate(() => window.field.isConnected && window.root.activeElement === window.field));
    assert.equal(await rows(), 60);
    assert.equal(await page.locator("header em").textContent(), "× 900");
    await page.locator("[type=search]").fill("");
    await page.locator("[data-do=back]").press("Enter");
    assert.ok(await page.evaluate(() => window.root.activeElement?.classList.contains("row")));
    await page.close();
  } finally {
    await browser.close();
  }
});

test("the page keeps its place, an error stays shown, a reload is followed", async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
  try {
    const page = await open(browser, "home-inventory-card");
    const result = await page.evaluate(async () => {
      const { card, root, wait } = window;
      document.body.style.paddingTop = "1200px";
      await wait();
      const height = card.offsetHeight;
      // Back on the page before the subscription answers.
      window.answer = () => ({ revision: 1, items: window.items });
      const { subscribeMessage } = window.connection;
      window.connection.subscribeMessage = () => new Promise(() => {});
      card.remove();
      document.body.append(card);
      const back = card.offsetHeight === height;
      window.connection.subscribeMessage = subscribeMessage;
      card.restart();
      await wait();
      // The integration reloads: the list stays on screen, then the card asks again by itself.
      const before = window.subscriptions.length;
      const { setTimeout: later } = window;
      window.setTimeout = (fn, ms) => later(fn, ms === 5000 ? 20 : ms);
      window.send({ revision: -1, items: [] });
      const during = [card.error, root.querySelectorAll(".row").length];
      await wait(100);
      const after = [card.error, window.subscriptions.length - before];
      // Home Assistant restarts.
      for (const fn of [...window.listeners]) fn();
      await wait();
      const restarted = [window.subscriptions.length - before, window.listeners.size, window.subscriptions.at(-1).resubscribe];
      // The label cannot be made here: its error must still be there once the click is over.
      card.path = ["Room 0", "Shelf 0", "A"];
      card.draw();
      root.querySelector("[data-do=label]").click();
      await wait(200);
      return { back, during, after, restarted, error: root.querySelector("ha-card output").textContent };
    });
    assert.deepEqual(result, { back: true, during: [true, 60], after: [false, 1], restarted: [2, 1, false], error: "Error" });
    await page.close();
  } finally {
    await browser.close();
  }
});

test("the box that is out goes on when a quantity changes, and another one starts afresh", async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
  try {
    const page = await open(browser, "home-inventory-card");
    const starts = await page.evaluate(async () => {
      const list = (quantity) => ["A1", "B2"].map((box, i) => ({ ...window.items[i], room: "R", cupboard: "S", box, quantity }));
      const show = (revision, box) => {
        window.card.path = ["R", "S", box];
        window.send({ revision, items: list(revision) });
      };
      const out = async () => {
        const [run] = window.root.getAnimations();
        await run.ready;
        return [run.effect.target.getAttribute("class"), run.startTime];
      };
      const seen = [];
      for (const [revision, box] of [[2, "A1"], [3, "A1"], [4, "B2"]]) {
        show(revision, box);
        seen.push(await out());
        await window.wait(200);
      }
      return seen;
    });
    assert.deepEqual(starts.map(([name]) => name), ["box b-A1", "box b-A1", "box b-B2"]);
    assert.equal(starts[1][1], starts[0][1]);
    assert.ok(starts[2][1] > starts[1][1] + 300);
  } finally {
    await browser.close();
  }
});

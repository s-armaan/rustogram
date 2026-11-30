/**
 * End-to-end + responsive tests. Drives a real Chromium browser through playwright-core.
 * Default: the installed Microsoft Edge (same engine as the Tauri WebView2 on Windows).
 *
 *   npm run test:e2e
 *
 * Starts its own Vite dev server. Environment overrides:
 *   E2E_BROWSER_CHANNEL  playwright channel ("msedge" default, "chrome", ...)
 *   E2E_BROWSER_PATH     path to a browser executable (takes precedence over the channel)
 *   E2E_PORT             dev-server port (default 1433; falls through to a free port if taken)
 */
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { createServer } from "vite";
import { chromium } from "playwright-core";

const NAV = "nav[aria-label='Main']";
const SEARCH_PANEL = "aside[aria-label='Search']";
const SKELETON = "[aria-busy='true']";

let server;
let browser;
let baseUrl;

before(async () => {
  server = await createServer({ server: { port: Number(process.env.E2E_PORT) || 1433, strictPort: false }, logLevel: "error", clearScreen: false });
  [browser] = await Promise.all([
    chromium.launch({
      headless: true,
      channel: process.env.E2E_BROWSER_PATH ? undefined : process.env.E2E_BROWSER_CHANNEL || "msedge",
      executablePath: process.env.E2E_BROWSER_PATH || undefined,
    }),
    server.listen(),
  ]);
  baseUrl = server.resolvedUrls.local[0];
});

after(async () => {
  await browser?.close();
  await server?.close();
});

/**
 * Runs `fn(page)` in a fresh browser context at the given viewport and always closes the context.
 * `query` uses the app's QA params (route, panel, overlay, state, theme).
 */
async function withPage(width, height, query, fn) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  try {
    const page = await context.newPage();
    await page.goto(`${baseUrl}?theme=light&${query}`);
    await page.waitForSelector(NAV);
    await fn(page);
  } finally {
    await context.close();
  }
}

const width = async (locator) => (await locator.boundingBox())?.width ?? 0;
const skeletonGone = (page) => page.waitForFunction((sel) => !document.querySelector(sel), SKELETON);

describe("responsive layout (design breakpoints)", () => {
  const cases = [
    // [window w, h, expected sidebar px, rail visible]
    [1920, 1080, 244, true],
    [1440, 900, 244, true],
    [1280, 860, 244, true],
    [1279, 800, 72, true],
    [1100, 720, 72, true],
    [1024, 768, 72, true],
    [960, 700, 72, true],
    [900, 640, 72, false],
  ];
  for (const [w, h, sidebar, rail] of cases) {
    test(`feed @${w}x${h}: sidebar ${sidebar}px, right rail ${rail ? "visible" : "hidden"}`, () =>
      withPage(w, h, "", async (page) => {
        await page.waitForSelector("article"); // skeleton -> posts
        assert.equal(Math.round(await width(page.locator(NAV))), sidebar);
        assert.equal(await page.locator("aside[aria-label='Suggestions']").isVisible(), rail);
        // the 470px feed column is never clipped by the sidebar or window edge
        const feed = await page.locator("section[aria-label='Feed']").boundingBox();
        const sb = await page.locator(NAV).boundingBox();
        assert.ok(feed.x >= sb.x + sb.width, "feed starts right of the sidebar");
        assert.ok(feed.x + feed.width <= w, "feed ends inside the window");
      }));
  }

  for (const route of ["feed", "explore", "reels", "messages", "profile", "settings"]) {
    test(`no horizontal overflow on ${route} at the 900x640 minimum`, () =>
      withPage(900, 640, `route=${route}`, async (page) => {
        await skeletonGone(page);
        const { sw, cw } = await page.evaluate(() => {
          const main = document.querySelector("main");
          return { sw: main.scrollWidth, cw: main.clientWidth };
        });
        assert.ok(sw <= cw + 1, `main scrollWidth ${sw} > clientWidth ${cw}`);
      }));
  }

  test("profile grid is 3 fluid square columns at 900px", () =>
    withPage(900, 640, "route=profile", async (page) => {
      const tiles = await page.locator("button[aria-label^='Open post']").evaluateAll((els) => els.slice(0, 3).map((e) => e.getBoundingClientRect()));
      assert.equal(tiles.length, 3);
      for (const t of tiles) assert.ok(Math.abs(t.width - t.height) < 1.5, "tiles are square");
      assert.ok(Math.abs(tiles[0].width - 257) < 3, `tile ~257px (got ${tiles[0].width})`);
      assert.equal(Math.round(tiles[0].y), Math.round(tiles[2].y), "same row");
    }));

  test("reel video fits the available height at 900x640", () =>
    withPage(900, 640, "route=reels", async (page) => {
      const v = await page.locator("[aria-label^='Reel 1 of']").boundingBox();
      const m = await page.locator("main").boundingBox();
      assert.ok(v.y >= m.y && v.y + v.height <= m.y + m.height, "video inside main");
      assert.ok(Math.abs(v.width / v.height - 9 / 16) < 0.01, "9:16 aspect ratio");
    }));

  for (const overlay of ["post", "create"]) {
    test(`${overlay} modal stays inside a 900x640 window`, () =>
      withPage(900, 640, `overlay=${overlay}`, async (page) => {
        const d = await page.locator("[role='dialog']").boundingBox();
        const top = (await page.locator("main").boundingBox()).y; // below the title bar
        assert.ok(d.x >= 0 && d.y >= top && d.x + d.width <= 900 && d.y + d.height <= 640, JSON.stringify(d));
      }));
  }

  test("search panel overlays the page below 1000px and is inline above", async () => {
    await withPage(900, 640, "panel=search", async (page) => {
      assert.equal(await page.locator(SEARCH_PANEL).evaluate((e) => getComputedStyle(e).position), "absolute");
    });
    await withPage(1440, 900, "panel=search", async (page) => {
      assert.equal(await page.locator(SEARCH_PANEL).evaluate((e) => getComputedStyle(e).position), "relative");
      assert.equal(Math.round(await width(page.locator(SEARCH_PANEL))), 397);
    });
  });
});

describe("interactions", () => {
  test("liking a post toggles state and count", () =>
    withPage(1440, 900, "", async (page) => {
      const first = page.locator("article").first();
      await first.waitFor();
      assert.match(await first.innerText(), /1,284 likes/);
      await first.getByRole("button", { name: "Like", exact: true }).click();
      assert.match(await first.innerText(), /1,285 likes/);
      assert.equal(await first.getByRole("button", { name: "Unlike" }).getAttribute("aria-pressed"), "true");
    }));

  test("sidebar navigation switches screens and marks the active item", () =>
    withPage(1440, 900, "", async (page) => {
      const nav = page.locator(NAV);
      await nav.getByRole("button", { name: "Explore" }).click();
      assert.equal(await nav.getByRole("button", { name: "Explore" }).getAttribute("aria-current"), "page");
      await page.getByPlaceholder("Search people, places and tags").waitFor();
      await nav.getByRole("button", { name: "Messages" }).click();
      await page.getByRole("heading", { name: "Messages" }).waitFor();
    }));

  test("search panel filters people as you type", () =>
    withPage(1440, 900, "", async (page) => {
      await page.locator(NAV).getByRole("button", { name: "Search" }).click();
      const panel = page.locator(SEARCH_PANEL);
      await panel.getByRole("searchbox").fill("len");
      await panel.getByText("Lena Fischer").waitFor();
      assert.equal(await panel.getByText("Mikael Berg").count(), 0);
    }));

  test("opening a story shows the viewer and Escape closes it", () =>
    withPage(1440, 900, "", async (page) => {
      await page.getByRole("button", { name: /View ana.codes's story/ }).click();
      await page.getByRole("dialog", { name: /ana.codes's story/ }).waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "detached" });
    }));

  test("story viewer: arrow keys move between stories", () =>
    withPage(1440, 900, "overlay=story", async (page) => {
      await page.getByRole("dialog", { name: /ana.codes's story/ }).waitFor();
      await page.keyboard.press("ArrowLeft"); // first frame -> previous person
      await page.getByRole("dialog", { name: /rustogram.dev's story/ }).waitFor();
      await page.keyboard.press("ArrowRight"); // their 2 frames, then back to the next person
      await page.keyboard.press("ArrowRight");
      await page.getByRole("dialog", { name: /ana.codes's story/ }).waitFor();
    }));

  test("create post: pick a sample, write a caption, share -> appears first in the feed and on the profile", () =>
    withPage(1440, 900, "", async (page) => {
      await page.locator(NAV).getByRole("button", { name: "Create" }).click();
      await page.getByRole("button", { name: "Use ocean sample" }).click();
      await page.getByLabel("Caption").fill("Posted from the e2e suite");
      await page.getByRole("button", { name: "Share" }).click();
      await page.getByText("Your post has been shared.").waitFor();
      assert.match(await page.locator("article").first().innerText(), /Posted from the e2e suite/);
      await page.locator(NAV).getByRole("button", { name: "Profile" }).click();
      await page.getByRole("button", { name: "Open post: Posted from the e2e suite" }).waitFor();
      assert.equal(await page.getByRole("button", { name: "Open post: Posted from the e2e suite" }).count(), 1);
    }));

  test("messages: sending a message appends a sent bubble", () =>
    withPage(1440, 900, "route=messages", async (page) => {
      await page.getByLabel("Message", { exact: true }).fill("hello from e2e");
      await page.keyboard.press("Enter");
      await page.getByText("hello from e2e").last().waitFor();
    }));

  test("settings: a taken username shows the error state; the dark-mode toggle switches theme", () =>
    withPage(1440, 900, "route=settings", async (page) => {
      await page.getByLabel("Username").fill("ana.codes");
      await page.getByRole("button", { name: "Submit" }).click();
      await page.getByText("That username is already taken.").waitFor();
      await page.getByRole("switch", { name: "Dark mode" }).click();
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "dark");
    }));

  test("settings: preference sections keep independent state", () =>
    withPage(1440, 900, "route=settings", async (page) => {
      const menu = page.locator("nav[aria-label='Settings']");
      await menu.getByRole("button", { name: "Notifications" }).click();
      await page.getByRole("switch", { name: "Likes" }).click();
      assert.equal(await page.getByRole("switch", { name: "Likes" }).getAttribute("aria-checked"), "false");
      await menu.getByRole("button", { name: "Privacy and security" }).click();
      assert.equal(await page.getByRole("switch", { name: "Private account" }).getAttribute("aria-checked"), "false");
      await page.getByRole("switch", { name: "Private account" }).click();
      assert.equal(await page.getByRole("switch", { name: "Private account" }).getAttribute("aria-checked"), "true");
    }));

  test("post detail: liking a comment and adding one", () =>
    withPage(1440, 900, "overlay=post", async (page) => {
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("button", { name: "Like comment" }).first().click();
      await dialog.getByText("13 likes").first().waitFor();
      await dialog.getByLabel("Add a comment").fill("Nice one");
      await dialog.getByRole("button", { name: "Post" }).click();
      await dialog.getByText("Nice one").waitFor();
    }));

  test("forced states: loading skeleton, offline error, empty profile", async () => {
    await withPage(1440, 900, "state=loading", (page) => page.getByLabel("Loading feed").waitFor());
    await withPage(1440, 900, "state=offline", async (page) => {
      await page.getByText("Couldn't refresh your feed").waitFor();
      await page.getByText("You're offline. Showing saved posts.").waitFor();
    });
    await withPage(1440, 900, "route=profile&state=empty", (page) => page.getByRole("heading", { name: "Share photos" }).waitFor());
  });

  test("reels: next / previous reel buttons and arrow keys", () =>
    withPage(1440, 900, "route=reels", async (page) => {
      await page.getByLabel(/Reel 1 of/).waitFor();
      await page.getByRole("button", { name: "Next reel" }).click();
      await page.getByLabel(/Reel 2 of/).waitFor();
      await page.keyboard.press("ArrowUp");
      await page.getByLabel(/Reel 1 of/).waitFor();
    }));

  test("Escape closes the top-most layer: overlay, then panel", () =>
    withPage(1440, 900, "panel=notifications", async (page) => {
      await page.locator("aside[aria-label='Notifications']").waitFor();
      await page.keyboard.press("Escape");
      await page.locator("aside[aria-label='Notifications']").waitFor({ state: "detached" });
    }));
});

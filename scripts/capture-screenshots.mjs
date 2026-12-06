// Saves a real 1920x1080 screenshot of each live project website into public/images/projects/<id>.jpg.
// The ids match src/data/projects.ts, so the cards show the screenshots inside the 3D laptop frames automatically.
//
// Run on your own computer (needs internet). Windows PowerShell 5.1, in the project folder:
//   npm install -D playwright
//   npx playwright install chromium
//   npm run screenshots
// Only some sites:   npm run screenshots -- lugz estora
// Test with another address: npm run screenshots -- --url lugz=https://example.com/
import { chromium } from "playwright";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";

const OUT = "public/images/projects";
const SITES = {
  lugz: "https://www.lugz.com/",
  "porter-york": "https://porterandyork.com/",
  shopcart: "https://shopcart.reactbd.com/",
  osw: "https://www.osw.uk.com/",
  threadsphere: "https://threadspherellc.com/",
  ferron: "https://ferronimmigration.ca/",
  "mg-directory": "https://mg-directory-demo.vercel.app/",
  xanix: "https://zainab-khtech.github.io/XANIX-cosmetics-/",
  estora: "https://zainab-khtech.github.io/estora-realty/",
};
const ATTEMPTS = 3;

// --- command line: ids to capture, and --url id=address overrides (used for testing)
const args = process.argv.slice(2);
const overrides = {};
const only = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--url" && args[i + 1]) {
    const [id, ...rest] = args[++i].split("=");
    overrides[id] = rest.join("=");
  } else if (!args[i].startsWith("--")) only.push(args[i]);
}
const targets = Object.entries({ ...SITES, ...overrides }).filter(([id]) => !only.length || only.includes(id));
if (!targets.length) {
  console.error("No matching project ids. Known ids: " + Object.keys(SITES).join(", "));
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COOKIE_WORDS = /^(accept( all)?( cookies)?|allow( all)?( cookies)?|agree|i agree|got it|ok(ay)?|continue|close|dismiss|no thanks|reject all)$/i;

async function dismissBanners(page) {
  // 1. click an obvious accept / close button
  for (const frame of page.frames()) {
    try {
      const buttons = await frame.$$("button, [role=button], a.button, input[type=button], input[type=submit]");
      for (const b of buttons.slice(0, 80)) {
        const text = ((await b.innerText().catch(() => "")) || (await b.getAttribute("value").catch(() => "")) || "").trim();
        if (COOKIE_WORDS.test(text) && (await b.isVisible().catch(() => false))) {
          await b.click({ timeout: 1500 }).catch(() => {});
          await sleep(400);
        }
      }
    } catch { /* frame went away */ }
  }
  // 2. hide what is left of well-known consent widgets and fixed pop-ups
  await page
    .addStyleTag({
      content: `#onetrust-consent-sdk, #onetrust-banner-sdk, #CybotCookiebotDialog, .cookie-banner, .cookie-notice, .cookie-consent, .cc-window, .cc-banner, [id*="cookie" i][class*="banner" i], [class*="cookie" i][class*="banner" i], [aria-label*="cookie" i], .klaviyo-form, .needsclick[role=dialog] { display: none !important; }`,
    })
    .catch(() => {});
}

async function settle(page) {
  await page.waitForLoadState("load").catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {}); // some sites never go idle: that is fine
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  // scroll through the page once so lazy images start loading, then back to the top
  await page.evaluate(async () => {
    const h = Math.min(document.body.scrollHeight, 6000);
    for (let y = 0; y < h; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  }).catch(() => {});
  await page
    .waitForFunction(() => Array.from(document.images).filter((i) => i.getBoundingClientRect().top < innerHeight).every((i) => i.complete), null, { timeout: 12000 })
    .catch(() => {});
  await sleep(1500); // entrance animations
}

/** Rejects blank pages and browser error screens. Returns a reason string, or null when the page looks real. */
async function looksBroken(page, response, shot, checker) {
  if (!response) return "no response";
  if (response.status() >= 400) return `HTTP ${response.status()}`;
  const info = await page.evaluate(() => ({
    text: (document.body?.innerText || "").trim(),
    title: document.title || "",
    visual: document.querySelectorAll("img, svg, video, canvas, picture").length,
  }));
  if (/^(404|403|500|502|503)\b|not found|access denied|this site can.?t be reached|err_|application error/i.test(info.title)) return `error page ("${info.title.slice(0, 50)}")`;
  if (info.text.length < 40 && info.visual < 2) return "page has almost no content";
  // pixel check: a flat single-colour image is a blank page
  const base64 = shot.toString("base64");
  const spread = await checker.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/jpeg;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 54;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0, 96, 54);
    const d = x.getImageData(0, 0, 96, 54).data;
    let sum = 0, sq = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      sum += l; sq += l * l; n++;
    }
    const mean = sum / n;
    return Math.sqrt(Math.max(0, sq / n - mean * mean));
  }, base64);
  if (spread < 6) return "screenshot is blank (one flat colour)";
  return null;
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, locale: "en-US", userAgent: undefined });
const checker = await context.newPage();
await checker.goto("about:blank");

const ok = [];
const failed = [];

for (const [id, url] of targets) {
  let reason = "unknown";
  let done = false;
  for (let attempt = 1; attempt <= ATTEMPTS && !done; attempt++) {
    const page = await context.newPage();
    try {
      console.log(`[${id}] attempt ${attempt}/${ATTEMPTS}: ${url}`);
      const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
      await settle(page);
      await dismissBanners(page);
      await sleep(500);
      const shot = await page.screenshot({ type: "jpeg", quality: 88 });
      const bad = await looksBroken(page, response, shot, checker);
      if (bad) throw new Error(bad);
      // write to a temporary file first, so a bad capture can never replace a good screenshot
      const tmp = `${OUT}/${id}.tmp.jpg`;
      await writeFile(tmp, shot);
      await rename(tmp, `${OUT}/${id}.jpg`);
      ok.push(id);
      done = true;
      console.log(`[${id}] saved ${OUT}/${id}.jpg (${Math.round(shot.length / 1024)} KB)`);
    } catch (e) {
      reason = String(e.message || e).split("\n")[0].slice(0, 140);
      console.log(`[${id}] failed: ${reason}`);
      await rm(`${OUT}/${id}.tmp.jpg`, { force: true }).catch(() => {});
      if (attempt < ATTEMPTS) await sleep(2000 * attempt);
    } finally {
      await page.close().catch(() => {});
    }
  }
  if (!done) failed.push({ id, url, reason });
}
await browser.close();

console.log("\n==== RESULT ====");
console.log(`SUCCESSFUL (${ok.length}): ${ok.length ? ok.join(", ") : "none"}`);
console.log(`FAILED (${failed.length}):`);
for (const f of failed) console.log(`  - ${f.id}  ${f.url}\n      reason: ${f.reason}`);
if (failed.length) console.log("Run again for only the failed ones, for example:  npm run screenshots -- " + failed.map((f) => f.id).join(" "));
process.exit(failed.length ? 1 : 0);

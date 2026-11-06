/**
 * Captures 5 raw app screenshots via headless Chrome at 390×844 @3x DPR.
 * Output → screenshots/raw/screen-{1..5}.png
 */
import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '../screenshots/raw');
const APP = 'http://localhost:50469';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const W = 390, H = 844, DPR = 3;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    `--window-size=${W},${H}`,
    '--hide-scrollbars',
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: DPR });

// ── Helpers ────────────────────────────────────────────────────────────────
const wait = (ms) => new Promise(r => setTimeout(r, ms));

const shot = async (name) => {
  await wait(400);
  await page.screenshot({ path: `${OUT}/${name}.png`, type: 'png' });
  console.log(`  ✓ ${name}.png`);
};

const reactInput = async (selector, value) => {
  await page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, selector, value);
};

const reactClick = async (predicate) => {
  await page.evaluate((pred) => {
    const all = [...document.querySelectorAll('button')];
    const btn = all.find(b => eval(`(${pred})(b)`));
    if (btn) btn.click();
  }, predicate.toString());
};

// ── Screen 1: Welcome (clean) ──────────────────────────────────────────────
console.log('Screen 1: Welcome');
await page.goto(APP, { waitUntil: 'networkidle0' });
await shot('screen-1-welcome');

// ── Screen 1b: Welcome with flavor typed ──────────────────────────────────
console.log('Screen 1b: Welcome + flavor');
await reactInput('input[type="text"]', 'high-protein mango peanut butter chunk');
await wait(200);
await shot('screen-1b-flavor');

// ── Screen 2: Mode Select ─────────────────────────────────────────────────
console.log('Screen 2: Mode Select');
await page.evaluate(() => {
  const form = document.querySelector('form');
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
});
await wait(400);
// Toggle Gelato on too
await reactClick(b => b.textContent.includes('Gelato'));
await wait(200);
await shot('screen-2-modes');

// ── Screen 3: Recipe Builder ───────────────────────────────────────────────
console.log('Screen 3: Recipe Builder');
await reactClick(b => b.textContent.includes('Build My Recipe'));
await wait(500);
await shot('screen-3-builder');

// ── Screen 3 scrolled: Pint Monitor ───────────────────────────────────────
console.log('Screen 4: Pint Monitor');
await page.evaluate(() => {
  const el = document.querySelector('.flex-1.overflow-y-auto');
  if (el) el.scrollTop = 650;
});
await wait(300);
await shot('screen-4-pint');

await browser.close();
console.log('\nAll raw screenshots captured.');

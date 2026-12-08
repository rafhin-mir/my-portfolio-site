// Browser smoke test for the navigation: desktop top bar links, phone ☰ menu.
// Needs the dev server running. Run: npm run smoke [-- http://localhost:3010]
import puppeteer from 'puppeteer';

const BASE = process.argv[2] || 'http://localhost:3000';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };

const browser = await puppeteer.launch({ headless: true });

async function open(path, [w, h], mobile) {
  const p = await browser.newPage();
  await p.setRequestInterception(true);
  p.on('request', (r) => (/google|gtag|_vercel/.test(r.url()) ? r.abort() : r.continue())); // no fake analytics visits
  p.on('pageerror', (e) => errors.push(`${path} @${w}px: script error: ${e.message}`));
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  await p.goto(BASE + path, { waitUntil: 'networkidle0' });
  await wait(3000); // loader
  return p;
}
const visibleLinks = (p) => p.$$eval('.nav-links a', (as) => as.filter((a) => a.getBoundingClientRect().width > 0).length);

// desktop: all six page links in the top bar, no ☰
const d = await open('/services/', [1440, 900], false);
expect((await visibleLinks(d)) === 6, '1440px: top bar does not show all six page links');
expect(await d.$eval('.nav-hamburger', (b) => getComputedStyle(b).display === 'none'), '1440px: ☰ visible on desktop');
await d.close();

// phone: ☰ opens the full-screen menu (twice), Escape closes it
const p = await open('/services/', [390, 664], true);
const menu = () => p.evaluate(() => ({
  open: !document.getElementById('navOverlay').inert,
  shown: getComputedStyle(document.getElementById('navOverlay')).opacity === '1',
  links: [...document.querySelectorAll('.nav-overlay-links li')].every((li) => getComputedStyle(li).opacity === '1'),
}));
for (const round of [1, 2]) {
  await p.tap('#navToggle'); await wait(1200);
  let s = await menu();
  expect(s.open && s.shown && s.links, `390px: menu round ${round} did not open with all links visible`);
  await p.keyboard.press('Escape'); await wait(900);
  s = await menu();
  expect(!s.open && !s.shown, `390px: menu round ${round} did not close`);
}
await p.close();

await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('smoke: OK');

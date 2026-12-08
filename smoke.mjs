// Browser smoke test for the navigation: desktop top bar, phone dock + card menu.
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
  await wait(3500); // loader + dock entrance
  return p;
}

const tapMenu = async (p) => {
  const [x, y] = await p.$eval('.cardnav-dock-menu', (e) => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
  await p.mouse.click(x, y);
};
const state = (p) => p.evaluate(() => ({
  open: !document.getElementById('navOverlay').inert,
  cards: [...document.querySelectorAll('.cardnav-list li')].every((li) => getComputedStyle(li).opacity === '1'),
  pageTransform: document.getElementById('pageContent').style.transform,
  willChange: document.getElementById('pageContent').style.willChange,
  scrollY: Math.round(scrollY),
  dockShown: getComputedStyle(document.querySelector('.cardnav-dock')).opacity === '1',
}));

// desktop: the classic top bar with every page link, no dock
{
  const d = await open('/services/', [1440, 900], false);
  const r = await d.evaluate(() => ({
    links: [...document.querySelectorAll('.nav-links a')].filter((a) => a.getBoundingClientRect().width > 0).length,
    dock: getComputedStyle(document.querySelector('.cardnav-dock')).display,
  }));
  expect(r.links === 6, `1440px: top bar shows ${r.links} of 6 page links`);
  expect(r.dock === 'none', '1440px: dock visible on desktop');
  await d.close();
}

// phone: dock + card menu
for (const [size, mobile] of [[[390, 664], true]]) {
  const tag = `${size[0]}px`;

  // menu opens and closes twice (a reversed GSAP from() once left the cards invisible on reopen),
  // from halfway down the page, and puts you back where you were
  const p = await open('/services/', size, mobile);
  expect((await state(p)).dockShown, `${tag}: dock not visible on /services/`);
  await p.evaluate(() => scrollTo(0, 600)); await wait(400);
  for (const round of [1, 2]) {
    await tapMenu(p); await wait(2000); // last card settles at ~1.6s
    let s = await state(p);
    expect(s.open && s.cards, `${tag}: menu round ${round} did not open with all cards visible`);
    // wheel or keys must not move the page behind it
    const [cx, cy] = await p.$eval('.cardnav-card', (e) => { const b = e.getBoundingClientRect(); return [b.x + 20, b.y + 20]; });
    await p.mouse.move(cx, cy); await p.mouse.wheel({ deltaY: 400 }); await p.keyboard.press('PageDown'); await p.keyboard.press('End'); await wait(400);
    expect((await state(p)).scrollY === 600, `${tag}: page scrolled behind the open menu`);
    await p.keyboard.press('Escape'); await wait(1300);
    s = await state(p);
    expect(!s.open && !s.pageTransform && !s.willChange, `${tag}: menu round ${round} did not close cleanly`);
    expect(s.scrollY === 600, `${tag}: scroll position lost (${s.scrollY})`);
  }
  // a cancelled tap (finger slides off the button) must not leave will-change behind:
  // it would pin every position:fixed element inside the page (lightbox) to the document top
  const [x, y] = await p.$eval('.cardnav-dock-menu', (e) => { const b = e.getBoundingClientRect(); return [b.x + 10, b.y + 10]; });
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y - 200); await p.mouse.up(); await wait(300);
  expect(!(await state(p)).willChange, `${tag}: cancelled tap left will-change on the page`);
  await p.close();

  // home: dock hidden at the hero, shown once "Clients / Featured by" comes up, hidden again at the top
  const h = await open('/', size, mobile);
  expect(!(await state(h)).dockShown, `${tag}: home dock visible before scrolling`);
  const top = await h.$eval('[data-dock-reveal]', (e) => e.getBoundingClientRect().top + scrollY);
  await h.evaluate((t) => scrollTo(0, t - innerHeight * 0.85 + 80), top); await wait(900);
  expect((await state(h)).dockShown, `${tag}: home dock did not appear at the clients section`);
  await h.evaluate(() => scrollTo(0, 0)); await wait(900);
  expect(!(await state(h)).dockShown, `${tag}: home dock did not hide back at the top`);
  await h.close();
}

await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('smoke: OK');

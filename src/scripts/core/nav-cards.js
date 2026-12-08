// Card menu: the whole page shrinks to a peek at the bottom, cards rise behind it.
// Opened from the dock (any [data-cardnav-toggle]); closed by Close, Escape, or tapping the page.
const root     = document.documentElement;
const page     = document.getElementById('pageContent');
const menu     = document.getElementById('navOverlay');
const closeBtn = document.getElementById('cardnavClose');
const toggles  = document.querySelectorAll('[data-cardnav-toggle]');
const cards    = menu.querySelectorAll('.cardnav-list li');
const reduce   = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tl = null;
let opener = null;
let paused = [];
let lockY = 0;

menu.inert = true;

const isOpen = () => !menu.inert;

function setExpanded(open) {
  toggles.forEach((t) => {
    t.setAttribute('aria-expanded', String(open));
    t.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
}

function openMenu() {
  const y = lockY = scrollY;
  const phone = innerWidth <= 760;
  // the shrunk page tucks in just under the cards, always leaving a visible peek
  const peek = Math.min(menu.querySelector('.cardnav-list').getBoundingClientRect().bottom + (phone ? 20 : 48), innerHeight - 110);

  root.classList.add('cardnav-open');
  page.classList.add('is-shrunk');
  menu.inert = false;
  setExpanded(true);
  // pause playing videos: decoding them while the page scales is the main source of dropped frames
  paused = [...page.querySelectorAll('video')].filter((v) => !v.paused);
  paused.forEach((v) => v.pause());

  if (tl) tl.kill();
  tl = gsap.timeline({
    onReverseComplete: () => {
      gsap.set(page, { clearProps: 'transform,transformOrigin,clipPath,willChange' });
      paused.forEach((v) => v.play().catch(() => {}));
      paused = [];
      root.classList.remove('cardnav-open');
      page.classList.remove('is-shrunk');
    }
  });
  tl.timeScale(reduce ? 20 : 1)
    // own GPU layer only while moving (it would break fixed elements inside the page otherwise);
    // clip to the screen you were on, so it shrinks into one card instead of the whole long page
    .set(page, { willChange: 'transform', transformOrigin: '50% ' + y + 'px', clipPath: 'inset(' + y + 'px 0 ' + Math.max(0, page.offsetHeight - y - innerHeight) + 'px 0 round 18px)' })
    .to(page, { y: peek, scale: phone ? 0.8 : 0.42, duration: 1.05, ease: 'expo.inOut', force3D: true })
    // fromTo, not from: a reversed from() leaves things hidden, and the next from() would animate hidden to hidden
    .fromTo('.cardnav-bar', { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.45)
    .fromTo(cards, { y: 90, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 1, stagger: 0.07, ease: 'expo.out', force3D: true }, 0.35)
    .fromTo('.cardnav-img img', { scale: 1.25 }, { scale: 1, duration: 1.3, stagger: 0.07, ease: 'expo.out', force3D: true }, 0.35);
  closeBtn.focus({ preventScroll: true });
}

function closeMenu() {
  menu.inert = true;
  setExpanded(false);
  if (opener) opener.focus({ preventScroll: true });
  tl.timeScale(reduce ? 20 : 1.6).reverse();
}

toggles.forEach((t) => t.addEventListener('click', () => {
  if (isOpen()) return closeMenu();
  opener = t;
  openMenu();
}));
closeBtn.addEventListener('click', closeMenu);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) closeMenu(); });
// tapping the shrunk page brings it back
page.addEventListener('click', (e) => {
  if (!isOpen()) return;
  e.preventDefault();
  e.stopPropagation();
  closeMenu();
}, true);
// overflow:hidden on <html> resets scroll here (body has overflow-x:hidden), so block scroll input instead
const blockScroll = (e) => { if (isOpen()) e.preventDefault(); }; // the menu itself never scrolls
addEventListener('wheel', blockScroll, { passive: false });
addEventListener('touchmove', blockScroll, { passive: false });
// keys, scrollbar drag and trackpad momentum still scroll, so pin the page where it was
addEventListener('scroll', () => { if (isOpen() && scrollY !== lockY) scrollTo(0, lockY); });

// load the card photos once the page has settled, so they aren't decoding mid-animation
addEventListener('load', () => setTimeout(() => {
  menu.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
}, 1500));

// Desktop top bar: solid with a blur once you scroll past the hero edge
const siteNav = document.querySelector('.site-nav');
const navScrolled = () => siteNav.classList.toggle('is-scrolled', scrollY > 80);
navScrolled();
addEventListener('scroll', navScrolled, { passive: true });

// Dock (up to 1024px). On a page with [data-dock-reveal] (home: "Clients / Featured by") CSS keeps it hidden
// until that element's top passes 85% of the screen height, and again if you scroll back above it.
// Everywhere else it rises in after load.
const dock = document.querySelector('.cardnav-dock');
const dockTrigger = document.querySelector('[data-dock-reveal]');
if (dockTrigger) {
  const show = (on) => { dock.classList.toggle('is-shown', on); dock.inert = !on; };
  show(false);
  new IntersectionObserver(([e]) => show(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: '0px 0px -15% 0px' })
    .observe(dockTrigger);
} else if (!reduce) {
  gsap.from(dock, { y: 40, opacity: 0, duration: 1, delay: 0.6, ease: 'expo.out', clearProps: 'all' });
}

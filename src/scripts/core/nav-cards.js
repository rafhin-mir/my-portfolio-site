// Card menu: the whole page shrinks to a peek at the bottom, cards rise behind it.
const siteNav  = document.querySelector('.site-nav');
const page     = document.getElementById('pageContent');
const toggle   = document.getElementById('navToggle');
const menu     = document.getElementById('navOverlay');
const closeBtn = document.getElementById('cardnavClose');
const cards    = menu.querySelectorAll('.cardnav-list li');
const reduce   = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tl = null;

menu.inert = true;

function updateNavScrollState() {
  siteNav.classList.toggle('is-scrolled', window.scrollY > 80);
}
updateNavScrollState();
window.addEventListener('scroll', updateNavScrollState, { passive: true });

function isOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }

function openMenu() {
  const y = window.scrollY;
  const phone = innerWidth <= 760;
  const scale = phone ? 0.8 : 0.42;
  // the shrunk page tucks in just under the cards, always leaving a visible peek
  const listBottom = menu.querySelector('.cardnav-list').getBoundingClientRect().bottom;
  const peek = Math.min(listBottom + (phone ? 20 : 48), innerHeight - 110);

  // fixed nav would jump to the top of a transformed parent, so pin it where it is
  siteNav.style.position = 'absolute';
  siteNav.style.top = y + 'px';
  document.documentElement.classList.add('cardnav-open');
  page.classList.add('is-shrunk');
  menu.inert = false;
  toggle.setAttribute('aria-expanded', 'true');
  toggle.setAttribute('aria-label', 'Close menu');

  if (tl) tl.kill();
  page.style.willChange = 'transform'; // own GPU layer while moving, so iOS doesn't repaint the page every frame
  tl = gsap.timeline({
    onReverseComplete: () => {
      gsap.set(page, { clearProps: 'transform,transformOrigin,clipPath,willChange' });
      siteNav.style.position = siteNav.style.top = '';
      document.documentElement.classList.remove('cardnav-open');
      page.classList.remove('is-shrunk');
    }
  });
  tl.timeScale(reduce ? 20 : 1)
    // clip to the screen you were on, so it shrinks into one card instead of the whole long page
    .set(page, { transformOrigin: '50% ' + y + 'px', clipPath: 'inset(' + y + 'px 0 ' + Math.max(0, page.offsetHeight - y - innerHeight) + 'px 0 round 18px)' })
    .to(page, { y: peek, scale: scale, duration: 0.85, ease: 'power3.inOut', force3D: true })
    // fromTo, not from: a reversed from() leaves cards hidden, and the next from() would animate hidden to hidden
    .fromTo(cards, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out', force3D: true }, 0.25);
  closeBtn.focus({ preventScroll: true });
}

function closeMenu() {
  if (!tl) return;
  menu.inert = true;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open menu');
  tl.timeScale(reduce ? 20 : 1.3).reverse();
}

toggle.addEventListener('click', () => (isOpen() ? closeMenu() : openMenu()));
closeBtn.addEventListener('click', closeMenu);
// tapping the shrunk page brings it back
page.addEventListener('click', (e) => {
  if (!isOpen()) return;
  e.preventDefault();
  e.stopPropagation();
  closeMenu();
}, true);
// overflow:hidden on <html> resets scroll here (body has overflow-x:hidden), so block scroll input instead
const blockScroll = (e) => { if (isOpen() && !e.target.closest('.cardnav')) e.preventDefault(); };
addEventListener('wheel', blockScroll, { passive: false });
addEventListener('touchmove', blockScroll, { passive: false });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) closeMenu(); });

// load the card photos once the page has settled, so they aren't decoding mid-animation
addEventListener('load', () => setTimeout(() => {
  menu.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
}, 1500));

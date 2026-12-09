(function () {
  gsap.registerPlugin(ScrollTrigger);

  function init() {
    // Same entrance timing as the Services header.
    var tl = gsap.timeline({ delay: 0.1 });
    tl.from('.wds-hero-inner > *', { opacity: 0, y: 14, duration: 0.3, stagger: 0.07, ease: 'power3.out' });

    gsap.utils.toArray('.wds-zigzag').forEach(function (z) {
      gsap.from(z.querySelectorAll('.wds-zz-step'), {
        scrollTrigger: { trigger: z, start: 'top 85%' },
        opacity: 0, y: 16, duration: 0.32, stagger: 0.1, ease: 'power2.out'
      });
    });
  }

  // Each timeline's line fills as it scrolls through, and its dots light up.
  function initProcessFill() {
    document.querySelectorAll('.wds-zigzag').forEach(function (zigzag) {
      var fill = zigzag.querySelector('.wds-zigzag-fill');
      if (!fill) return;
      gsap.to(fill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: zigzag, start: 'top 65%', end: 'bottom 55%', scrub: 0.6 }
      });
      zigzag.querySelectorAll('.wds-zz-dot').forEach(function (dot) {
        ScrollTrigger.create({
          trigger: dot,
          start: 'top 60%',
          onEnter: function () { dot.classList.add('is-lit'); },
          onLeaveBack: function () { dot.classList.remove('is-lit'); }
        });
      });
    });
  }

  // The site details under the curve follow whichever site's screen is at the front.
  function initWorkInfo() {
    var curve = document.getElementById('workCurve');
    if (!curve) return;
    var panels = document.querySelectorAll('.wds-work-content');
    function sync(card) {
      if (!card) return;
      panels.forEach(function (p) { p.classList.toggle('is-current', p.dataset.site === card.dataset.site); });
    }
    curve.addEventListener('curve:front', function (e) { sync(e.detail.card); });
    sync(curve.querySelector('.is-front')); // curve.js loads first, so the first front is already set
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); initWorkInfo(); initProcessFill(); });
  } else {
    init();
    initWorkInfo();
    initProcessFill();
  }
})();

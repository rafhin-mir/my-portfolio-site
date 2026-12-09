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

  // The site details under the curve follow whichever site is at the front, and each arrow
  // is labelled with the site it goes to.
  function initWorkInfo() {
    var curve = document.getElementById('workCurve');
    if (!curve) return;
    var panels = document.querySelectorAll('.wds-work-content');
    var names = Array.prototype.map.call(panels, function (p) { return p.querySelector('.wds-work-name').textContent; });
    var btns = document.querySelectorAll('.curve-btn[aria-controls="workCurve"]');
    function sync(card) {
      if (!card) return;
      var i = +card.dataset.site;
      panels.forEach(function (p) { p.classList.toggle('is-current', +p.dataset.site === i); });
      btns.forEach(function (b) {
        var name = names[i + (+b.dataset.dir)];
        if (name) b.querySelector('.curve-btn-label').textContent = name;
      });
    }
    curve.addEventListener('curve:front', function (e) { sync(e.detail.card); });
    sync(curve.querySelector('.is-front')); // curve.js loads first, so the first front is already set
  }

  // Live view: each site's full-page screenshot scrolls slowly down and back up inside its card.
  function initWorkScroll() {
    var tweens = [];
    document.querySelectorAll('#workCurve .wds-work-shot').forEach(function (frame, i) {
      var img = frame.querySelector('img');
      var tween = null;
      function build() {
        if (tween) { tween.kill(); gsap.set(img, { y: 0 }); }
        var range = img.clientHeight - frame.clientHeight;
        if (!img.naturalWidth || range <= 4) return;
        var leg = Math.min(Math.max(range / 110, 3), 30); // ~110px a second
        tween = tweens[i] = gsap.timeline({ repeat: -1, delay: 1, defaults: { ease: 'sine.inOut' } })
          .to(img, { y: -range, duration: leg })
          .to(img, { y: -range, duration: 1.2 })
          .to(img, { y: 0, duration: leg })
          .to(img, { y: 0, duration: 1.2 });
      }
      if (img.complete && img.naturalWidth) build();
      else img.addEventListener('load', build, { once: true });
      new ResizeObserver(build).observe(frame);
    });
    // pause while the section is off screen
    new IntersectionObserver(function (entries) {
      var on = entries[0].isIntersecting;
      tweens.forEach(function (t) { if (t) on ? t.resume() : t.pause(); });
    }).observe(document.getElementById('workCurve'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); initWorkInfo(); initWorkScroll(); initProcessFill(); });
  } else {
    init();
    initWorkInfo();
    initWorkScroll();
    initProcessFill();
  }
})();

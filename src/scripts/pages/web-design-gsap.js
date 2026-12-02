(function () {
  gsap.registerPlugin(ScrollTrigger);

  function init() {
    // Same entrance timing as the Services header.
    var tl = gsap.timeline({ delay: 0.1 });
    tl.from('.wds-hero-inner > *', { opacity: 0, y: 14, duration: 0.3, stagger: 0.07, ease: 'power3.out' });

    gsap.from('.wds-work-item', {
      scrollTrigger: { trigger: '.wds-work-rail', start: 'top 85%' },
      opacity: 0, y: 20, duration: 0.35, stagger: 0.08, ease: 'power2.out'
    });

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

  function initWorkRail() {
    var rail = document.querySelector('.wds-work-rail');
    if (!rail) return;
    var items = Array.prototype.slice.call(rail.querySelectorAll('.wds-work-item'));
    var activeIndex = 0;
    var hoverTimer = null;

    function setActive(i) {
      if (i === activeIndex) return;
      items[activeIndex].classList.remove('is-active');
      activeIndex = i;
      items[activeIndex].classList.add('is-active');
    }

    items.forEach(function (item, i) {
      item.addEventListener('pointerenter', function () {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { setActive(i); }, 60);
      });
      item.addEventListener('click', function (e) {
        if (e.target.closest('.wds-work-link')) return;
        setActive(i);
      });
    });
  }

  function initWorkScroll() {
    var rail = document.querySelector('.wds-work-rail');
    if (!rail) return;
    var tweens = [];

    rail.querySelectorAll('.wds-work-item').forEach(function (item, i) {
      var frame = item.querySelector('.wds-work-shot');
      var img = item.querySelector('.wds-work-shot img');
      if (!frame || !img) return;

      var tween = null;

      function build() {
        if (tween) { tween.kill(); gsap.set(img, { y: 0 }); }
        var renderedW = img.clientWidth; // actual rendered width, after the CSS min-width clamp
        var frameH = frame.clientHeight;
        if (!img.naturalWidth || !renderedW || !frameH) return;

        var renderedH = renderedW * (img.naturalHeight / img.naturalWidth);
        var range = renderedH - frameH;
        if (range <= 4) { tween = tweens[i] = null; return; }

        // Active (expanded) card scrolls fast, so the idea reads at a glance.
        // Collapsed strips stay slow/ambient.
        var pxPerSec = item.classList.contains('is-active') ? 170 : 42;
        var legDuration = Math.min(Math.max(range / pxPerSec, 2.2), 24);

        tween = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } })
          .to(img, { y: -range, duration: legDuration })
          .to(img, { y: -range, duration: 1 })
          .to(img, { y: 0, duration: legDuration })
          .to(img, { y: 0, duration: 1 });
        tweens[i] = tween; // replace, don't append: build() reruns on every resize
      }

      if (img.complete && img.naturalWidth) build();
      else img.addEventListener('load', build, { once: true });

      if (window.ResizeObserver) new ResizeObserver(build).observe(frame);
    });

    // Pause the loop entirely while the rail is off-screen.
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        var visible = entries[0].isIntersecting;
        tweens.forEach(function (t) { if (t) visible ? t.resume() : t.pause(); });
      }, { threshold: 0.05 }).observe(rail);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); initWorkRail(); initProcessFill(); initWorkScroll(); });
  } else {
    init();
    initWorkRail();
    initProcessFill();
    initWorkScroll();
  }
})();

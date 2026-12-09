(function () {
  gsap.registerPlugin(ScrollTrigger);

  function init() {
    var tl = gsap.timeline({ delay: 0.1 });
    tl.from('.hero-stripe',    { scaleX: 0, transformOrigin: 'left center', duration: 0.35, ease: 'power3.out' })
      .from('.hero-italic',    { opacity: 0, y: 12, duration: 0.3, ease: 'power2.out' }, '-=0.1')
      .from('.hero-bold-main', { opacity: 0, y: 16, duration: 0.32, ease: 'power3.out' }, '-=0.18')
      .from('.hero-carousel',  { opacity: 0, x: 30, duration: 0.4, ease: 'power2.out' }, '-=0.22')
      .from('.scroll-hint',    { opacity: 0, duration: 0.3, ease: 'power1.out' }, '-=0.05');

    var tiltEl = document.querySelector('.carousel-tilt');
    if (tiltEl) {
      gsap.fromTo(tiltEl,
        { rotateX: 35, rotateY: -75, rotateZ: -40 },
        {
          rotateX: 15, rotateY: -8, rotateZ: -8,
          duration: 2.2,
          ease: 'power3.out',
          delay: 0.3,
          onComplete: function () {
            gsap.set(tiltEl, { clearProps: 'transform' });
            tiltEl.style.animationPlayState = 'running';
          }
        }
      );
    }

    gsap.from('.mission-text', {
      scrollTrigger: { trigger: '.mission-section', start: 'top 80%' },
      opacity: 0, y: 20, duration: 0.45, ease: 'power2.out'
    });
    gsap.from('.mission-section .btn-ghost', {
      scrollTrigger: { trigger: '.mission-section', start: 'top 75%' },
      opacity: 0, y: 12, duration: 0.35, delay: 0.15, ease: 'power2.out'
    });

    gsap.from('.story-photo', {
      scrollTrigger: { trigger: '.story-section', start: 'top 80%' },
      opacity: 0, x: -30, duration: 0.6, ease: 'power2.out'
    });
    gsap.from(['.story-eyebrow', '.story-italic', '.story-heading', '.story-body', '.story-content .btn-ghost'], {
      scrollTrigger: { trigger: '.story-section', start: 'top 75%' },
      opacity: 0, y: 18, duration: 0.45, stagger: 0.06, ease: 'power2.out'
    });

    gsap.from('.brands-eyebrow', {
      scrollTrigger: { trigger: '.brands-section', start: 'top 82%' },
      opacity: 0, y: 10, duration: 0.3, ease: 'power2.out'
    });
    gsap.from('.brand-item', {
      scrollTrigger: { trigger: '.brands-grid', start: 'top 80%' },
      opacity: 0, y: 8, duration: 0.3, stagger: { each: 0.03, from: 'start' }, ease: 'power1.out'
    });

    gsap.from(['.exp-eyebrow', '.exp-italic-heading', '.exp-bold-heading'], {
      scrollTrigger: { trigger: '.exp-header', start: 'top 82%' },
      opacity: 0, y: 14, duration: 0.35, stagger: 0.07, ease: 'power2.out'
    });
    gsap.fromTo('.exp-item',
      { opacity: 0, y: 20 },
      { opacity: 0.8, y: 0, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: '.exp-grid', start: 'top 80%' } }
    );

    gsap.to('.cta-bg-img img', {
      scrollTrigger: {
        trigger: '.cta-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      },
      y: 40,
      ease: 'none'
    });
    gsap.from('.cta-inner', {
      scrollTrigger: { trigger: '.cta-section', start: 'top 80%' },
      opacity: 0, y: 20, duration: 0.4, ease: 'power2.out'
    });
  }

  function initHeroVideos() {
    var videos = Array.from(document.querySelectorAll('.carousel-card video'));
    if (!videos.length) return;

    // ~11MB across the 10 clips. On a slow connection or with data-saver on,
    // loading all of them is a real cost for a hero decoration - leave the
    // poster images showing instead of fetching any video.
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || /^(slow-2g|2g|3g)$/.test(conn.effectiveType))) return;

    // All 10 play at once - that's the intended effect for the 3D carousel. They're
    // expensive to keep decoding once the hero is scrolled out of view though, so
    // pause/resume the whole set based on visibility instead.
    var heroVisible = true;
    var heroSection = document.querySelector('.hero');
    if (heroSection && window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) {
          videos.forEach(function (v) { if (v.getAttribute('preload') === 'auto') v.play().catch(function () {}); });
        } else {
          videos.forEach(function (v) { v.pause(); });
        }
      }, { threshold: 0 });
      io.observe(heroSection);
    }

    videos.forEach(function (v, i) {
      setTimeout(function () {
        v.setAttribute('preload', 'auto');
        v.load();
        if (heroVisible) v.play().catch(function () {});
      }, i * 180);
    });
  }

  function initCarouselHover() {
    var cards = Array.from(document.querySelectorAll('.carousel-card'));
    var carousel = document.querySelector('.hero-carousel');
    if (!carousel || !cards.length) return;

    var active = null;
    var pendingX = 0;
    var pendingY = 0;
    var rafScheduled = false;

    // The cards are constantly moving (3D spin), so their rects can't be cached -
    // but mousemove can fire far more often than the screen redraws, so without
    // throttling this reflows 10 elements on every single event instead of once
    // per frame.
    function updateHover() {
      rafScheduled = false;
      var best = null, bestArea = 0;
      cards.forEach(function (card) {
        var r = card.getBoundingClientRect();
        if (pendingX >= r.left && pendingX <= r.right && pendingY >= r.top && pendingY <= r.bottom) {
          var area = r.width * r.height;
          if (area > bestArea) { bestArea = area; best = card; }
        }
      });
      if (best === active) return;
      if (active) active.classList.remove('is-hovered');
      active = best;
      if (active) active.classList.add('is-hovered');
    }

    carousel.addEventListener('mousemove', function (e) {
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (!rafScheduled) {
        rafScheduled = true;
        requestAnimationFrame(updateHover);
      }
    });

    carousel.addEventListener('mouseleave', function () {
      if (active) { active.classList.remove('is-hovered'); active = null; }
    });
  }

  // Curved carousel (Showcase + Brands). The cards sit on the inside of a cylinder with you at
  // its centre, so the side cards come closer and turn in. It loops, drifts a little as the page
  // scrolls past, and moves by drag/swipe, the arrows, or tapping a side card (which brings it
  // to the front). Only the front card's clip plays.
  function initCurves() {
    document.querySelectorAll('.curve').forEach(initCurve);
  }

  function initCurve(el) {
    var stage = el.querySelector('.curve-stage');
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cards = Array.from(stage.children);
    var real = cards.length;
    // enough cards to fill the arc on both sides without one visibly jumping across
    for (var k = 0; cards.length < 10; k++) {
      var c = cards[k % real].cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
      stage.appendChild(c);
      cards.push(c);
    }
    var n = cards.length;
    var videos = cards.map(function (c) { return c.querySelector('video'); });

    var base = +el.dataset.start || 0; // where the arrows/drag want to be (in cards)
    var pos = base;                    // where it is now, easing toward base + drift
    var drift = 0;                     // extra turn from page scroll
    var R, step, pitch, front = -1, visible = false, dragging = false, ticking = false, last = null;

    function measure() {
      var w = cards[0].offsetWidth;
      var vw = el.clientWidth;
      var gap = vw < 700 ? 12 : 20;
      R = Math.max(vw * 0.75, w * 1.6);
      pitch = w + gap;
      step = pitch / R;                      // radians between neighbours
      stage.style.perspective = Math.round(R * 1.7) + 'px'; // further back = gentler curve
      render();
    }

    function wrap(s) { return ((s % n) + n + n / 2) % n - n / 2; }

    function render() {
      var nearest = 0, best = 99;
      for (var i = 0; i < n; i++) {
        var s = wrap(i - pos);
        var a = s * step;
        var show = Math.abs(a) < 1.25;
        cards[i].style.visibility = show ? '' : 'hidden';
        if (show) {
          cards[i].style.transform = 'translateZ(' + R + 'px) rotateY(' + (-a) + 'rad) translateZ(' + (-R) + 'px)';
          cards[i].style.setProperty('--shade', Math.min(Math.abs(s) * 0.45, 0.85).toFixed(3)); // further round = darker
        }
        if (Math.abs(s) < best) { best = Math.abs(s); nearest = i; }
      }
      if (nearest !== front) setFront(nearest);
    }

    function setFront(i) {
      if (front > -1) { cards[front].classList.remove('is-front'); videos[front].pause(); }
      front = i;
      cards[i].classList.add('is-front');
      if (visible) play(videos[i]);
    }

    function play(v) {
      if (v.getAttribute('preload') !== 'auto') { v.setAttribute('preload', 'auto'); v.load(); }
      v.play().catch(function () {});
    }

    function tick(now) {
      var steps = last === null ? 1 : Math.min(now - last, 100) / 16.67; // frame-rate independent
      last = now;
      var target = base + drift;
      pos += (target - pos) * (reduce ? 1 : 1 - Math.pow(1 - 0.09, steps));
      if (Math.abs(target - pos) < 0.0005) pos = target;
      render();
      if (visible && (dragging || pos !== target)) requestAnimationFrame(tick);
      else { ticking = false; last = null; }
    }
    function kick() { if (!ticking && visible) { ticking = true; requestAnimationFrame(tick); } }

    function onScroll() {
      if (!visible || reduce) return;
      var r = el.getBoundingClientRect();
      var p = (innerHeight - r.top) / (innerHeight + r.height); // 0 entering, 1 leaving
      drift = (Math.min(Math.max(p, 0), 1) - 0.5) * 3; // about three cards over the section's pass
      kick();
    }

    // drag / swipe (vertical swipes still scroll the page: touch-action: pan-y)
    var startX = 0, startBase = 0, moved = 0, vx = 0, lastX = 0, lastT = 0;
    stage.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      dragging = true; moved = 0; vx = 0;
      startX = lastX = e.clientX; lastT = e.timeStamp; startBase = base;
      kick();
    });
    addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) el.classList.add('is-dragging');
      vx = vx * 0.7 + ((e.clientX - lastX) / Math.max(e.timeStamp - lastT, 1)) * 0.3;
      lastX = e.clientX; lastT = e.timeStamp;
      base = startBase - dx / pitch;
    });
    function release() {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('is-dragging');
      base = Math.round(base - (vx * 180) / pitch); // a flick carries on a little
      kick();
    }
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // a click that ended a drag does nothing; a click on a side card brings it to the front
    stage.addEventListener('click', function (e) {
      var card = e.target.closest('.curve-card');
      if (moved > 6 || (card && card !== cards[front])) {
        e.preventDefault();
        if (moved <= 6 && card) { base += Math.round(wrap(cards.indexOf(card) - pos)); kick(); }
      }
      moved = 0;
    }, true);
    // keyboard: focusing a side card's link turns it to the front
    stage.addEventListener('focusin', function (e) {
      var card = e.target.closest('.curve-card');
      if (card && card !== cards[front]) { base += Math.round(wrap(cards.indexOf(card) - pos)); kick(); }
    });
    el.querySelectorAll('.curve-btn').forEach(function (b) {
      b.addEventListener('click', function () { base = Math.round(base) + (+b.dataset.dir); kick(); });
    });

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { el.classList.add('is-in'); play(videos[front]); onScroll(); kick(); }
      else videos[front].pause();
    }, { rootMargin: '0px 0px -10% 0px' }).observe(el);

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', measure);
    measure();
    // entrance runs left to right across what's on screen
    cards.forEach(function (c, i) { c.style.setProperty('--i', Math.max(0, Math.round(wrap(i - pos)) + 3)); });
  }

  // Grab-and-drag the hero 3D carousel: horizontal drag spins the ring with
  // momentum on release (same lerp/decay technique as the brand marquee),
  // vertical drag tilts it within a clamped range and eases back to center
  // when let go. Works for mouse and touch alike via Pointer Events.
  function initCarouselDrag() {
    var wrap = document.getElementById('heroCarousel');
    var track = document.querySelector('.carousel-track');
    var dragLayer = document.querySelector('.carousel-drag');
    if (!wrap || !track || !dragLayer || !window.PointerEvent) return;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Hand the ring's rotation off from the CSS keyframe to JS so dragging can
    // take over seamlessly - same 70s-per-revolution rate, so there's no jump.
    track.style.animation = 'none';

    var AMBIENT_DEG = reduceMotion ? 0 : 360 / 70 / 60; // deg/frame, matches the old CSS rate
    var MAX_FLICK_DEG = 7;       // deg/frame cap so a hard flick doesn't go flying
    var DECAY = 0.97;            // momentum falloff per frame - closer to 1 = keeps coasting longer, like it has mass
    var MIN_MOMENTUM = 0.01;     // deg/frame below which momentum is considered done
    var DRAG_SENSITIVITY = 0.12; // deg of spin per px of horizontal drag - low on purpose, a small nudge shouldn't spin it far
    var TILT_SENSITIVITY = 0.05; // deg of tilt per px of vertical drag
    var TILT_MAX = 16;           // deg, clamp on the vertical tilt
    // Every value below is a *target* - the actual render always eases toward
    // it every frame (Smooothy's lerp/damp technique) instead of snapping to
    // wherever the last pointer event landed, which is what made drag feel
    // steppy: pointermove doesn't fire every frame, so without this the ring
    // only "catches up" in visible jumps. A lower lerp factor also means the
    // render lags further behind the target, which reads as the carousel
    // having weight/inertia rather than being weightless and twitchy.
    var ANGLE_LERP = 0.08;
    var TILT_LERP = 0.07;

    var targetAngle = 0, renderAngle = 0;
    var targetTilt = 0, renderTilt = 0;
    var momentumSpeed = 0;
    var mode = 'auto';        // 'auto' | 'momentum' (dragging drives the target directly)
    var dragging = false;
    // Vertical drag tilts on mouse, but never on touch - touch-action:pan-y
    // reserves vertical gestures for native page scroll, so trying to also
    // read vertical drag there just fights the browser and gets "stuck".
    var allowTilt = false;
    var lastX = 0, lastY = 0, lastT = 0;
    var velocity = 0; // smoothed horizontal deg/ms while dragging

    // All the constants above are tuned per ~16.67ms frame (60fps). rAF
    // doesn't always fire at a steady 60fps though - it dips under load, on a
    // throttled background tab, etc. - and on a 120Hz display it fires twice
    // as often. Applying a fixed per-frame delta made the spin speed drift
    // with whatever frame rate the browser actually achieved ("rotates too
    // slowly sometimes"). Scale every step by real elapsed time instead, so
    // the speed stays constant no matter the frame rate.
    var FRAME_MS = 16.67;
    var lastFrameTime = null;

    function tick(now) {
      var dt = lastFrameTime === null ? FRAME_MS : Math.min(now - lastFrameTime, 100);
      lastFrameTime = now;
      var steps = dt / FRAME_MS;

      if (!dragging) {
        if (mode === 'momentum') {
          momentumSpeed *= Math.pow(DECAY, steps);
          targetAngle += momentumSpeed * steps;
          if (Math.abs(momentumSpeed) < MIN_MOMENTUM) mode = 'auto';
        } else {
          targetAngle += AMBIENT_DEG * steps;
        }
        targetTilt = 0; // ease back to resting center once released
      }

      var angleStep = 1 - Math.pow(1 - ANGLE_LERP, steps);
      var tiltStep = 1 - Math.pow(1 - TILT_LERP, steps);
      renderAngle += (targetAngle - renderAngle) * angleStep;
      renderTilt += (targetTilt - renderTilt) * tiltStep;

      track.style.transform = 'rotateY(' + renderAngle + 'deg)';
      dragLayer.style.transform = 'rotateX(' + renderTilt + 'deg)';

      if (visible || dragging) {
        requestAnimationFrame(tick);
      } else {
        ticking = false;
        lastFrameTime = null; // don't count the paused time as one huge frame on resume
      }
    }

    // Only run the per-frame loop while the hero is on screen.
    var visible = true;
    var ticking = false;
    function startTicking() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(tick);
    }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) startTicking();
      }).observe(wrap);
    }

    function onDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      allowTilt = e.pointerType !== 'touch';
      mode = 'auto';
      velocity = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      wrap.classList.add('is-dragging');
    }

    function onMove(e) {
      if (!dragging) return;
      var x = e.clientX, y = e.clientY, t = performance.now();
      var dx = x - lastX, dy = y - lastY;
      var dt = Math.max(t - lastT, 1);

      targetAngle += dx * DRAG_SENSITIVITY;
      velocity = velocity * 0.7 + (dx * DRAG_SENSITIVITY / dt) * 0.3; // low-pass so one noisy sample can't dominate

      if (allowTilt) {
        targetTilt = Math.max(-TILT_MAX, Math.min(TILT_MAX, targetTilt - dy * TILT_SENSITIVITY));
      }

      lastX = x; lastY = y; lastT = t;
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      mode = 'momentum';
      momentumSpeed = Math.max(-MAX_FLICK_DEG, Math.min(MAX_FLICK_DEG, velocity * 16.67));
      wrap.classList.remove('is-dragging');
    }

    wrap.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    wrap.addEventListener('dragstart', function (e) { e.preventDefault(); });

    startTicking();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); initCarouselHover(); initCurves(); initHeroVideos(); initCarouselDrag(); });
  } else {
    init();
    initCarouselHover();
    initCurves();
    initHeroVideos();
    initCarouselDrag();
  }
})();

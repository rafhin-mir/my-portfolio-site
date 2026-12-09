// Curved carousel. Cards sit on the inside of a cylinder with you at its centre, so the side
// cards come closer and turn in. It loops, turns as the page scrolls past, and moves by
// drag/swipe, the arrows, or tapping a side card (which brings it to the front).
// Markup: .curve > .curve-stage > .curve-card × n. Arrows are .curve-btn[data-dir] inside the .curve,
// or anywhere with aria-controls set to the .curve's id. Styles live with the page.
// data-loop="false": no clones, it stops at the ends (an arrow is disabled there) and page scroll
// doesn't turn it. Use it when the cards are the whole set and must not look like more.
// Each time a new card reaches the front, the .curve element fires `curve:front` with { card }.
// A <video> in the front card plays; the others pause.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initCurve(el) {
    var stage = el.querySelector('.curve-stage');
    var cards = Array.from(stage.children);
    var real = cards.length;
    var loop = el.dataset.loop !== 'false';
    var btns = el.id ? document.querySelectorAll('.curve-btn[aria-controls="' + el.id + '"]') : el.querySelectorAll('.curve-btn');
    // enough cards to fill the arc on both sides without one visibly jumping across
    for (var k = 0; loop && cards.length < 10; k++) {
      var c = cards[k % real].cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.tabIndex = -1;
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

    function wrap(s) { return loop ? ((s % n) + n + n / 2) % n - n / 2 : s; }

    function measure() {
      var w = cards[0].offsetWidth;
      var vw = el.clientWidth;
      R = Math.max(vw * 0.75, w * 1.6);
      pitch = w + (vw < 700 ? 12 : 20);
      step = pitch / R;                                         // radians between neighbours
      stage.style.perspective = Math.round(R * 1.7) + 'px';     // further back = gentler curve
      render();
    }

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
      if (front > -1) {
        cards[front].classList.remove('is-front');
        if (videos[front]) videos[front].pause();
      }
      front = i;
      cards[i].classList.add('is-front');
      if (visible) play(videos[i]);
      if (!loop) btns.forEach(function (b) { b.disabled = (+b.dataset.dir < 0 && i === 0) || (+b.dataset.dir > 0 && i === n - 1); });
      el.dispatchEvent(new CustomEvent('curve:front', { detail: { card: cards[i] } }));
    }

    function play(v) {
      if (!v) return;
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
    // keep base + drift on a whole card, so it always comes to rest with one card dead centre
    function settle(target) {
      var t = Math.round(target);
      if (!loop) t = Math.min(Math.max(t, 0), n - 1);
      base = t - drift;
      kick();
    }
    function goTo(card) { base += wrap(cards.indexOf(card) - (base + drift)); kick(); }

    function onScroll() {
      if (!visible || reduce || !loop) return;
      var r = el.getBoundingClientRect();
      var p = (innerHeight - r.top) / (innerHeight + r.height); // 0 entering, 1 leaving
      drift = (Math.min(Math.max(p, 0), 1) - 0.5) * 3;         // about three cards over the pass
      kick();
      clearTimeout(snapTimer);
      snapTimer = setTimeout(function () { if (!dragging) settle(base + drift); }, 160); // scrolling stopped
    }
    var snapTimer;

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
      settle(base + drift - (vx * 180) / pitch); // a flick carries on a little
    }
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // a click that ended a drag does nothing; a click on a side card brings it to the front
    stage.addEventListener('click', function (e) {
      var card = e.target.closest('.curve-card');
      if (moved > 6 || (card && card !== cards[front])) {
        e.preventDefault();
        if (moved <= 6 && card) goTo(card);
      }
      moved = 0;
    }, true);
    // keyboard: focusing a side card turns it to the front
    stage.addEventListener('focusin', function (e) {
      var card = e.target.closest('.curve-card');
      if (card && card !== cards[front]) goTo(card);
    });
    btns.forEach(function (b) {
      b.addEventListener('click', function () { settle(base + drift + (+b.dataset.dir)); });
    });

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { el.classList.add('is-in'); play(videos[front]); onScroll(); kick(); }
      else if (videos[front]) videos[front].pause();
    }, { rootMargin: '0px 0px -10% 0px' }).observe(el);

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', measure);
    measure();
    // entrance runs left to right across what's on screen
    cards.forEach(function (c, i) { c.style.setProperty('--i', Math.max(0, Math.round(wrap(i - pos)) + 3)); });
  }

  document.querySelectorAll('.curve').forEach(initCurve);
})();

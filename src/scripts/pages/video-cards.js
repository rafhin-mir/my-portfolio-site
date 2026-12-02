// Shared video helpers for Automotive + Work. List this before the page's own script in pageScripts.

// Play now, and again once data arrives (a first play() on a slow connection can fail silently
// and leave the poster stuck). `ok` lets the caller veto, e.g. when the video's tab was switched away.
window.playWhenReady = function (v, ok) {
  var go = function () { if (v.paused && (!ok || ok())) v.play().catch(function () {}); };
  go();
  v.addEventListener('loadeddata', go);
  v.addEventListener('canplay', go);
};

// Hover previews: a card's clip loads on first hover, plays while hovered, rewinds on leave.
// Autoplay clips (data-autoplay) manage themselves and are skipped.
document.querySelectorAll('.auto-video-card, .work-card').forEach(function (card) {
  var v = card.querySelector('video:not([data-autoplay])');
  if (!v) return;
  card.addEventListener('pointerenter', function () {
    if (v.getAttribute('preload') !== 'auto') {
      v.setAttribute('preload', 'auto');
      v.load();
    }
    v.play().then(function () { card.classList.add('is-playing'); }).catch(function () {});
  });
  card.addEventListener('pointerleave', function () {
    card.classList.remove('is-playing');
    v.pause();
    v.currentTime = 0;
  });
});

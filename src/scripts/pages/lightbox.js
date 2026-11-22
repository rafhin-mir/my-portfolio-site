// Shared photo lightbox (Work + Automotive). The #lb element names its images
// via data-images; each image's parent element is the click target.
(function () {
  var lb      = document.getElementById('lb');
  var lbImg   = document.getElementById('lbImg');
  var lbClose = document.getElementById('lbClose');
  var lbPrev  = document.getElementById('lbPrev');
  var lbNext  = document.getElementById('lbNext');
  if (!lb) return;

  var imgs = Array.from(document.querySelectorAll(lb.dataset.images));
  if (!imgs.length) return;
  var current = 0;
  var lastTrigger = null;
  var lbFocusable = [lbClose, lbPrev, lbNext];

  function open(idx, triggerEl) {
    current = idx;
    lbImg.src = imgs[current].src;
    lbImg.alt = imgs[current].alt;
    if (triggerEl) lastTrigger = triggerEl;
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    // .lb's visibility transition (.22s) has to finish before Chrome treats
    // lbClose as focusable - a bare rAF isn't enough for focus() to stick.
    setTimeout(function () { lbClose.focus(); }, 230);
  }

  function close() {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  function prev() { open((current - 1 + imgs.length) % imgs.length); }
  function next() { open((current + 1) % imgs.length); }

  imgs.forEach(function (img, i) {
    var trigger = img.parentElement;
    trigger.addEventListener('click', function () { open(i, trigger); });
  });

  var viewGalleryBtn = document.getElementById('viewGalleryBtn');
  if (viewGalleryBtn) {
    viewGalleryBtn.addEventListener('click', function () { open(0, viewGalleryBtn); });
  }

  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click', function (e) { e.stopPropagation(); prev(); });
  lbNext.addEventListener('click', function (e) { e.stopPropagation(); next(); });
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-img-wrap')) close();
  });

  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();

    if (e.key === 'Tab') {
      var first = lbFocusable[0];
      var last  = lbFocusable[lbFocusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();

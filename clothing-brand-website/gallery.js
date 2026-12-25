/* Gallery page: tap a photo to see it bigger. No inline script, so it works with the site's security headers. */
(function () {
  'use strict';
  var tiles = [].slice.call(document.querySelectorAll('.g-tile'));
  var box = document.getElementById('g-lightbox');
  if (!tiles.length || !box) return;
  var img = document.getElementById('g-img');
  var src = document.getElementById('g-src');
  var cap = document.getElementById('g-cap');
  var cur = -1, opener = null;

  function show(i) {
    cur = (i + tiles.length) % tiles.length;
    var t = tiles[cur];
    src.setAttribute('srcset', t.getAttribute('data-full-webp'));
    img.setAttribute('src', t.getAttribute('data-full'));
    img.setAttribute('alt', t.getAttribute('data-alt') || '');
    cap.textContent = t.getAttribute('data-alt') || '';
  }
  function open(i, from) {
    opener = from || null;
    show(i);
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('g-close').focus();
  }
  function close() {
    box.hidden = true;
    document.body.style.overflow = '';
    img.removeAttribute('src');
    if (opener) opener.focus();
  }

  tiles.forEach(function (t, i) {
    t.addEventListener('click', function (e) { e.preventDefault(); open(i, t); });
  });
  document.getElementById('g-close').addEventListener('click', close);
  document.getElementById('g-prev').addEventListener('click', function () { show(cur - 1); });
  document.getElementById('g-next').addEventListener('click', function () { show(cur + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(dx < 0 ? cur + 1 : cur - 1);
    x0 = null;
  }, { passive: true });
})();

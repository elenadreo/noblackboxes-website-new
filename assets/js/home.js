/* No Black Boxes: scripts used only by the home page
   1. Student photos carousel ("After the course")
   2. Quotes carousel ("In their own words")
   3. The brain of boxes ("The curriculum")
   The 3D robot has its own file: home-robot.js */

// 1. Student photos carousel: moves on every few seconds, pauses while pointed at or focused; buttons and arrow keys also move it
(function () {
  var reel = document.getElementById('reel'), n = reel.children.length, i = 0, hold = false, seen = false;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(k) { i = (k + n) % n; reel.scrollTo({left: i * reel.clientWidth, behavior: still ? 'auto' : 'smooth'}); document.getElementById('reelcount').textContent = (i + 1) + ' / ' + n; }
  document.getElementById('reelprev').addEventListener('click', function () { go(i - 1); });
  document.getElementById('reelnext').addEventListener('click', function () { go(i + 1); });
  reel.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
  var box = reel.parentNode;
  ['mouseenter', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { hold = true; }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { hold = false; }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, {threshold: 0.4}).observe(box); else seen = true;
  if (!still) setInterval(function () { if (seen && !hold) go(i + 1); }, 3000);
})();
// 2. Quotes carousel: three at a time (one on a phone); moves on every few seconds, pauses while pointed at or focused
(function () {
  var row = document.getElementById('quotes'), n = row.children.length, page = 0, hold = false, seen = false;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function per() { return Math.max(1, Math.round(row.clientWidth / row.children[0].getBoundingClientRect().width)); }
  function pages() { return Math.ceil(n / per()); }
  function go(k) { var t = pages(); page = (k + t) % t; row.scrollTo({left: row.children[page * per()].offsetLeft - row.children[0].offsetLeft, behavior: still ? 'auto' : 'smooth'}); document.getElementById('qcount').textContent = (page + 1) + ' / ' + t; }
  document.getElementById('qprev').addEventListener('click', function () { go(page - 1); });
  document.getElementById('qnext').addEventListener('click', function () { go(page + 1); });
  row.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(page - 1); if (e.key === 'ArrowRight') go(page + 1); });
  var box = row.parentNode;
  ['mouseenter', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { hold = true; }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { hold = false; }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, {threshold: 0.5}).observe(row); else seen = true;
  if (!still) setInterval(function () { if (seen && !hold) go(page + 1); }, 6000);
  window.addEventListener('resize', function () { go(0); }); go(0);
})();
// 3. The brain of boxes: they fall into place once, then one box at a time turns grey and is named;
// the pointer (or keyboard focus) picks which, and the light on the cards follows the pointer
(function () {
  var wrap = document.getElementById('boxes'), sec = document.getElementById('curriculum'), bs = Array.prototype.slice.call(wrap.querySelectorAll('.bx')), step = 0, held = null, timer = null, ready = false;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw() { var n = held === null ? step % bs.length : held;
    bs.forEach(function (b, i) { b.classList.toggle('on', ready && i === n); });
    document.getElementById('bcount').textContent = 'Box ' + (n + 1) + ' of 28'; document.getElementById('bname').textContent = bs[n].dataset.n; }
  bs.forEach(function (b, i) { ['mouseenter', 'focus', 'click'].forEach(function (ev) { b.addEventListener(ev, function () { held = i; draw(); }); }); });
  wrap.addEventListener('mouseleave', function () { if (held !== null) step = held; held = null; draw(); });
  function start() { ready = true; wrap.classList.add('done'); draw(); if (!still) timer = setInterval(function () { if (held === null) { step = (step + 1) % bs.length; draw(); } }, 1100); }
  function arrive() { wrap.classList.add('in'); if (still) start(); else setTimeout(start, bs.length * 55 + 800); }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); arrive(); } }, {threshold: 0.35}); io.observe(wrap); } else arrive();
  sec.addEventListener('pointermove', function (e) {
    var r = wrap.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    dx = Math.max(-1.2, Math.min(1.2, dx)); dy = Math.max(-1.2, Math.min(1.2, dy));
    wrap.style.setProperty('--sx', (-dx * 7).toFixed(1) + 'px'); wrap.style.setProperty('--sy', (-dy * 7 + 2).toFixed(1) + 'px');
    wrap.style.setProperty('--ang', (Math.atan2(-dx, dy) * 180 / Math.PI).toFixed(0) + 'deg');
  });
  sec.addEventListener('pointerleave', function () { ['--sx', '--sy', '--ang'].forEach(function (k) { wrap.style.removeProperty(k); }); });
  draw();
})();

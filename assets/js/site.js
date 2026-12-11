/* No Black Boxes: shared script for pages on the new design. It does two things for the top bar. */
(function () {
  var btn = document.querySelector('.menubtn'), menu = document.getElementById('menu');
  if (!btn || !menu) return;

  /* 1. The "Menu" button on phones: shows and hides the whole menu under the top bar. */
  btn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* 2. Tabs that open a list (Courses, About...): a click or tap opens the list and closes the others.
        With a mouse the list already opens when the pointer is over the tab; this is for touch screens. */
  var groups = menu.querySelectorAll('.group');
  function closeAll(except) {
    groups.forEach(function (g) {
      if (g === except) return;
      g.classList.remove('open');
      g.querySelector('.grouphead').setAttribute('aria-expanded', 'false');
    });
  }
  groups.forEach(function (g) {
    var head = g.querySelector('.grouphead');
    head.addEventListener('click', function () {
      closeAll(g);
      head.setAttribute('aria-expanded', g.classList.toggle('open') ? 'true' : 'false');
    });
  });
  /* a click anywhere else, or the Escape key, closes any open list */
  document.addEventListener('click', function (e) { if (!e.target.closest('.group')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); if (document.activeElement) document.activeElement.blur(); } });

  /* 3. Phones only: the top bar comes back when you scroll up.
        Reading down, the bar scrolls away as usual. As soon as you scroll up a little,
        it slides in at the top of the screen, so the menu is always one small swipe away.
        Back at the top of the page, it returns to its normal place. */
  var bar = document.querySelector('header.bar');
  var phone = window.matchMedia('(max-width:820px)');
  if (bar) {
    /* an empty block that keeps the bar's space while the bar floats, so the page does not jump */
    var space = document.createElement('div');
    space.className = 'barspace';
    bar.parentNode.insertBefore(space, bar);
    var lastY = window.scrollY, ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY, h = bar.offsetHeight;
      if (!phone.matches || menu.classList.contains('open')) { lastY = y; return; }
      if (y <= 0 || (y < h && !bar.classList.contains('float'))) {
        /* at the top: the bar sits in its normal place */
        bar.classList.remove('float', 'shown'); space.style.height = '0px';
        document.body.classList.remove('barshown');
      } else if (y > h) {
        if (!bar.classList.contains('float')) { space.style.height = h + 'px'; bar.classList.add('float'); }
        var up = y < lastY - 4, down = y > lastY + 4;
        if (up) { bar.classList.add('shown'); document.body.classList.add('barshown'); }
        if (down) { bar.classList.remove('shown'); document.body.classList.remove('barshown'); }
      }
      if (Math.abs(y - lastY) > 4) lastY = y;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    phone.addEventListener('change', function () { bar.classList.remove('float', 'shown'); space.style.height = '0px'; document.body.classList.remove('barshown'); });
  }
})();

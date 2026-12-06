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
})();

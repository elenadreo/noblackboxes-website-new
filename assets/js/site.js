/* No Black Boxes: shared script for pages on the new design.
   The "Menu" button on phones: shows and hides the list of links under the top bar. */
(function () {
  var btn = document.querySelector('.menubtn'), menu = document.getElementById('menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
})();

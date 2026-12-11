/* No Black Boxes: script used only by the Curriculum page.
   It does two things with the table of 28 boxes:
   1. THE FLIGHT. The boxes start gathered in the shape of the logo (the brain).
      When the visitor scrolls to them, they fly to their places in the table.
   2. OPENING A BOX. Pointing at a box (or tapping it on a phone) shows the text of that topic under the table.
   Without this script the page still works: the table is simply there, and all 28 texts are listed. */
(function () {
  var grid  = document.getElementById('boxgrid');                              // the table
  var boxes = Array.prototype.slice.call(grid.querySelectorAll('.cbox'));      // its 28 boxes
  var infos = document.getElementById('topicinfos');                           // the 28 texts
  var again = document.getElementById('again');                                // the "Play it again" button
  // true when the visitor's device asks for no animations
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Where each box sits in the logo, as [left, top] in percent of the brain's width and height.
  // These are the same 28 positions as the brain on the home page.
  var BRAIN = [[24.26,46.71],[42.36,51.42],[44.77,35.95],[61.05,45.08],[54.34,31.54],[67.06,37.10],[77.42,50.82],
               [81.80,32.27],[76.78,19.21],[69.48,11.60],[62.62,4.83],[50.59,1.63],[58.58,22.90],[44.08,16.74],
               [37.33,0.00],[23.32,3.44],[30.18,19.52],[22.09,26.77],[12.28,8.04],[4.29,16.50],[0.00,25.86],
               [4.29,37.10],[50.05,63.44],[72.73,59.27],[59.57,67.73],[66.17,77.70],[13.02,41.93],[26.63,35.95]];
  var BOX_W = 0.182, BOX_H = 0.223;      // one box, as a share of the brain's width and height
  var SHAPE = 165.5 / 202.8;             // the brain's height divided by its width

  // 1a. Move every box from its place in the table to its place in the brain.
  //     Nothing is taken out of the table: each box is only shifted and shrunk with "transform".
  function toBrain() {
    boxes.forEach(function (b) { b.style.transform = ''; });           // measure the table places first
    var g = grid.getBoundingClientRect();
    var w = Math.min(380, g.width * 0.8), h = w * SHAPE;               // the size of the brain
    var x0 = (g.width - w) / 2, y0 = Math.min((g.height - h) / 2, 70); // centred, near the top
    boxes.forEach(function (b, i) {
      var r = b.getBoundingClientRect();
      var dx = x0 + BRAIN[i][0] / 100 * w - (r.left - g.left);
      var dy = y0 + BRAIN[i][1] / 100 * h - (r.top - g.top);
      b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' +
                          (BOX_W * w / r.width).toFixed(3) + ',' + (BOX_H * h / r.height).toFixed(3) + ')';
    });
    grid.classList.add('asbrain');                                     // hides the names while in the brain
  }
  // 1b. Let every box go back to its own place in the table (the CSS makes this a smooth flight)
  function toTable() {
    grid.classList.remove('asbrain');
    boxes.forEach(function (b) { b.style.transform = ''; });
  }
  // 1c. The whole flight: brain first, without movement, then the table
  function play() {
    grid.classList.add('jump'); toBrain();        // "jump" switches the smooth movement off for a moment
    grid.offsetHeight;                            // makes the browser apply the brain positions now
    grid.classList.remove('jump');
    setTimeout(toTable, 1300);
  }

  // 2. Opening a box: mark it, and show only its text
  function open(box) {
    boxes.forEach(function (b) { b.classList.toggle('on', b === box); b.setAttribute('aria-expanded', b === box); });
    Array.prototype.forEach.call(infos.children, function (a) { a.hidden = a.id !== box.getAttribute('aria-controls'); });
  }
  boxes.forEach(function (b) {
    // pointing at a box with the mouse, or reaching it with the Tab key, opens it
    b.addEventListener('mouseenter', function () { open(b); });
    b.addEventListener('focus', function () { open(b); });
    // a click or a tap opens it too; on a phone the text is below the table, so bring it into view
    b.addEventListener('click', function () {
      open(b);
      infos.scrollIntoView({block: 'nearest', behavior: still ? 'auto' : 'smooth'});
    });
  });
  infos.classList.add('one');       // from now on only one text shows at a time
  open(boxes[0]);                   // the first box is open to begin with

  if (still) return;                // no animations wanted: the table stays as it is
  // Start as the brain, and fly to the table the first time the boxes are well in view
  grid.classList.add('jump'); toBrain(); grid.offsetHeight; grid.classList.remove('jump');
  function arrive() { setTimeout(toTable, 1300); again.hidden = false; }   // the brain holds for a moment, then flies
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); arrive(); } }, {threshold: 0.45});
    io.observe(grid);
  } else arrive();
  again.addEventListener('click', play);
})();

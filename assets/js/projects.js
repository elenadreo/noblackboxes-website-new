/* No Black Boxes: script for the Student projects page
   1. Builds the Year and Topic filter buttons from the project cards in the page
   2. Shows only the cards that match the search and the chosen filters
   3. Opens a project in a window ("the box"), with its video and details

   To add a project you only edit projects/index.html: copy one <article class="proj"> block.
   Nothing in this file needs to change. */
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.proj'));
  var search = document.getElementById('q'), countEl = document.getElementById('count'), noneEl = document.getElementById('none');
  var chosen = { year: 'All', tag: 'All' };

  // 1. filter buttons: one per year and one per topic found on the cards
  function uniq(list) { return list.filter(function (v, i) { return v && list.indexOf(v) === i; }); }
  var years = uniq(cards.map(function (c) { return c.dataset.year; })).sort().reverse();
  var tags = uniq([].concat.apply([], cards.map(function (c) { return c.dataset.tags.split(',').map(function (s) { return s.trim(); }); }))).sort();
  function pills(holderId, key, values) {
    var holder = document.getElementById(holderId);
    ['All'].concat(values).forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pill'; b.textContent = v; b.setAttribute('aria-pressed', v === 'All' ? 'true' : 'false');
      b.addEventListener('click', function () {
        chosen[key] = v;
        Array.prototype.forEach.call(holder.children, function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        apply();
      });
      holder.appendChild(b);
    });
  }
  pills('years', 'year', years);
  pills('topics', 'tag', tags);

  // 2. show the cards that match
  function apply() {
    var q = search.value.trim().toLowerCase(), n = 0;
    cards.forEach(function (c) {
      var ok = (chosen.year === 'All' || c.dataset.year === chosen.year) &&
               (chosen.tag === 'All' || c.dataset.tags.split(',').map(function (s) { return s.trim(); }).indexOf(chosen.tag) >= 0) &&
               (!q || c.textContent.toLowerCase().indexOf(q) >= 0);
      c.hidden = !ok; if (ok) n++;
    });
    countEl.textContent = n === 1 ? 'Showing 1 project' : 'Showing ' + n + ' projects';
    noneEl.hidden = n !== 0;
  }
  search.addEventListener('input', apply);
  document.getElementById('clear').addEventListener('click', function () {
    search.value = ''; chosen.year = chosen.tag = 'All';
    document.querySelectorAll('.pill').forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === 'All' ? 'true' : 'false'); });
    apply();
  });
  apply();

  // 3. the opened box
  var box = document.getElementById('box'), video = document.getElementById('boxvideo'), text = document.getElementById('boxtext'), copied = document.getElementById('copied');
  function open(card) {
    document.getElementById('boxlabel').textContent = card.querySelector('.projbody .tag').textContent;
    // the video only starts loading when the box is opened
    video.hidden = !card.dataset.video;   // some projects have no video yet
    video.classList.toggle('tall', !!card.querySelector('.projmedia.tall'));   // upright videos get a taller area
    video.innerHTML = !card.dataset.video ? '' : '<iframe src="https://player.vimeo.com/video/' + card.dataset.video + '?badge=0&autopause=0&title=0&byline=0&portrait=0" title="Video of ' +
      card.querySelector('h3').textContent.replace(/"/g, '') + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    // title, builder and the longer text are copied from the card
    text.innerHTML = '<h2>' + card.querySelector('h3').innerHTML + '</h2>' +
      '<p class="projsub">' + card.querySelector('.projsub').innerHTML + '</p>' +
      '<p class="by">' + card.querySelector('.by').innerHTML + '</p>' + card.querySelector('.projmore').innerHTML;
    copied.textContent = '';
    history.replaceState(null, '', '#' + card.id);   // so the address in the browser points at this project
    box.showModal(); box.scrollTop = 0;
  }
  function close() { box.close(); }
  box.addEventListener('close', function () { video.innerHTML = ''; history.replaceState(null, '', location.pathname); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });   // a click on the dark area outside closes it
  document.getElementById('boxclose').addEventListener('click', close);
  document.getElementById('copylink').addEventListener('click', function () {
    var done = function () { copied.textContent = 'Link copied'; };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, function () { copied.textContent = location.href; });
    else copied.textContent = location.href;
  });
  cards.forEach(function (c) {
    c.querySelectorAll('.projmedia,.open').forEach(function (b) { b.addEventListener('click', function () { open(c); }); });
  });
  // a link such as /projects/#cora opens that project straight away
  function openFromAddress() {
    var card = location.hash && document.getElementById(location.hash.slice(1));
    if (card && card.classList.contains('proj') && !box.open) open(card);
  }
  openFromAddress();
  addEventListener('hashchange', openFromAddress);
})();

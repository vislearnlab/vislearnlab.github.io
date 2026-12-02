// Lab header for pages outside the main site (e.g. the drawing explorers).
// Usage, as the first thing in <body>:
//   <script src="https://www.vislearnlab.org/site-header.js" data-current="explorers"></script>
// Inserts the same header as the main site (menu, logo, wavy edge) and loads
// header-wave.js to draw the edge. data-current marks the active menu item.
(function () {
  var me = document.currentScript;
  var BASE = me && me.src ? me.src.replace(/site-header\.js.*$/, '') : 'https://www.vislearnlab.org/';
  var V = '202612011632';
  var current = (me && me.getAttribute('data-current')) || '';
  var items = [
    ['home', 'Home', ''],
    ['join', 'Join the lab', 'join-the-lab.html'],
    ['people', 'People', 'people.html'],
    ['photos', 'Photos', 'photos.html'],
    ['research', 'Research', 'research.html'],
    ['publications', 'Publications', 'publications.html'],
    ['resources', 'Resources', 'resources.html'],
    ['explorers', 'Drawing explorers', 'drawing-explorer/'],
    ['participate', 'Participate', 'participate.html']
  ];

  function link(href) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
  }
  link('https://fonts.googleapis.com/css2?family=Lato:wght@400;700&display=swap');
  link(BASE + 'site-header.css?v=' + V);

  var header = document.createElement('header');
  header.className = 'site-header vll-header';
  header.innerHTML =
    '<div class="vll-wrap"><nav aria-label="Main"><ul class="nav">' +
    items.map(function (it) {
      return '<li><a href="' + BASE + it[2] + '"' + (it[0] === current ? ' aria-current="page"' : '') + '>' + it[1] + '</a></li>';
    }).join('') +
    '</ul></nav><a class="lab-logo-link" href="' + BASE + '"><img src="' + BASE + 'img/logo-header.png?v=' + V +
    '" alt="UCSD Visual Learning Lab, home" width="360" height="360"></a></div>';

  function mount() {
    document.body.insertBefore(header, document.body.firstChild);
    var s = document.createElement('script'); s.src = BASE + 'header-wave.js?v=' + V; document.body.appendChild(s);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();

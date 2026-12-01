// Wavy bottom edge for the header bar. On wide screens the wave joins the top
// wave line of the logo where it meets the logo's circle, so the bar's edge
// runs through the whale's waves. Logo coordinates are in its 360px source.
(function () {
  var TRACE = [40,266.5,44,264.5,48,263,52,261,56,259.5,60,257.5,64,257,68,257,72,258.5,76,260,80,261.5,84,263.5,88,265.5,92,267.5,96,269,100,271,104,272.5,108,274,112,275,116,275,120,278,124,279.5,128,278,132,278.5,136,278.5,140,278.5,144,278.5,148,277.5,152,277,156,275.5,160,274.5,164,273.5,168,271.5,172,269.5,176,267.5,180,265.5,184,263.5,188,261.5,192,259.5,196,257,200,255,204,253.5,208,251.5,212,250,216,248.5,220,247.5,224,246.5,228,245.5,232,245,236,245,240,245,244,245,248,246,252,246.5,256,248,260,249,264,250.5,268,252,272,253.5,276,255.5,280,257,284,259,288,260.5,292,262,296,263,300,264,304,265,308,265,312,265,316,264.5,319,264.5]; // logo's top wave line, x,y pairs
  var L = 320, A = 6, K = 2 * Math.PI / L; // wavelength / amplitude (logo px)
  var BAR_TOP = '#ffffff', BAR_BOTTOM = '#d3eaf0', INK = '#197b9b';
  var header = document.querySelector('.site-header');
  var logo = document.querySelector('.lab-logo-link img');
  if (!header || !logo) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'header-wave'); svg.setAttribute('aria-hidden', 'true');
  var fill = document.createElementNS(NS, 'path'), line = document.createElementNS(NS, 'path');
  var defs = document.createElementNS(NS, 'defs'), grad = document.createElementNS(NS, 'linearGradient');
  grad.setAttribute('id', 'header-wave-grad'); grad.setAttribute('gradientUnits', 'userSpaceOnUse');
  grad.setAttribute('x1', 0); grad.setAttribute('x2', 0);
  [[0, BAR_TOP], [0.45, BAR_TOP], [0.8, '#e9f4f7'], [1, BAR_BOTTOM]].forEach(function (st) {
    var e = document.createElementNS(NS, 'stop'); e.setAttribute('offset', st[0]); e.setAttribute('stop-color', st[1]); grad.appendChild(e);
  });
  defs.appendChild(grad);
  fill.setAttribute('fill', 'url(#header-wave-grad)');
  line.setAttribute('fill', INK);
  svg.appendChild(defs); svg.appendChild(fill); svg.appendChild(line);
  header.insertBefore(svg, header.firstChild);
  header.classList.add('has-wave');

  function sine(x0, x1, y0, phase, s, ox) {
    // points from x0 to x1 (page px) of y = y0 + A*s*(sin(K*(x-xr)/s + phase) - sin(phase))
    var pts = [], step = x1 > x0 ? 3 : -3, xr = x0;
    for (var x = x0; step > 0 ? x <= x1 : x >= x1; x += step) {
      pts.push([x, y0 + A * s * (Math.sin(K * (x - xr) / s + phase) - Math.sin(phase))]);
    }
    pts.push([x1, y0 + A * s * (Math.sin(K * (x1 - xr) / s + phase) - Math.sin(phase))]);
    return pts;
  }
  // filled ribbon along pts whose thickness goes from w0 (first point) to w1 (last point)
  function ribbon(pts, w0, w1) {
    var n = pts.length - 1, top = [], bot = [];
    pts.forEach(function (p, i) {
      var t = n ? i / n : 0, w = (w0 + (w1 - w0) * t * t * (3 - 2 * t)) / 2;
      top.push([p[0], p[1] - w]); bot.push([p[0], p[1] + w]);
    });
    return d(top) + d(bot.reverse()).replace(/^M/, 'L') + 'Z';
  }
  function d(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }

  function draw() {
    var hr = header.getBoundingClientRect(), lr = logo.getBoundingClientRect();
    var W = hr.width, H = hr.height, s = lr.width / 360;
    var ox = lr.left - hr.left, oy = lr.top - hr.top;
    var overhang = lr.bottom > hr.bottom - 4 && !header.classList.contains('is-compact');
    var left, mid = [], right, sw;
    if (overhang) {
      for (var i = 0; i < TRACE.length; i += 2) mid.push([ox + TRACE[i] * s, oy + TRACE[i + 1] * s]);
      var a = mid[0], b = mid[mid.length - 1];
      // left: rising into the logo (slope matches the trace's left end); right: leaves at a trough
      left = sine(a[0], 0, a[1], Math.PI, s).reverse();
      right = sine(b[0], W, b[1], Math.PI / 2, s);
      sw = Math.max(1.5, 5 * s);
    } else {
      s = 0.5; sw = 2;
      left = sine(0, W, H - A * s - sw, 0, s); right = [];
    }
    var all = left.concat(mid, right);
    var maxY = Math.max.apply(null, all.map(function (p) { return p[1]; }));
    svg.setAttribute('width', W); svg.setAttribute('height', maxY + sw + 2);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (maxY + sw + 2));
    // one smooth fade: white at the top of the bar to light teal at the wave
    var minY = Math.min.apply(null, all.map(function (p) { return p[1]; }));
    grad.setAttribute('y1', 0); grad.setAttribute('y2', minY);
    fill.setAttribute('d', 'M0 0L' + W + ' 0' + d(all.slice().reverse()).replace(/^M/, 'L') + 'Z');
    var thin = Math.max(0.6, sw * 0.18); // thickness at the page edges
    if (right.length) {
      line.setAttribute('d', ribbon(left, thin, sw) + ribbon(right, sw, thin));
    } else { // phones: thickest in the middle, thin at both edges
      var m = Math.floor(left.length / 2);
      line.setAttribute('d', ribbon(left.slice(0, m + 1), thin, sw) + ribbon(left.slice(m), sw, thin));
    }
  }
  draw();

  // Pinned header: once the full header has scrolled away, show a slim fixed
  // version (small logo, one row of links). A spacer keeps the page from jumping.
  var spacer = document.createElement('div');
  spacer.className = 'header-spacer';
  header.parentNode.insertBefore(spacer, header.nextSibling);
  var fullH = 0, compact = false;
  function measure() { if (!compact) fullH = header.offsetHeight; }
  function onScroll() {
    var want = window.scrollY > fullH + 20;
    if (want === compact) return;
    compact = want;
    spacer.style.height = compact ? fullH + 'px' : '0';
    header.classList.toggle('is-compact', compact);
    draw();
  }
  measure();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  window.addEventListener('resize', draw);
  window.addEventListener('load', draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
})();

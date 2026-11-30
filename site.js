// Visual Learning Lab: dot cloud, scroll fade-ins, and the home figure cross-fade.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- dot cloud: scattered points settle into clusters, then loosen again ---- */
  var COLORS = ['#2389a6', '#7f8fc9', '#e08a5b', '#6fae8e', '#d4b14a', '#c2657f'];

  function rand(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function gauss(r) { var u = r() || 1e-6, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function Cloud(canvas) {
    var strip = canvas.classList.contains('cloud-strip');
    var ctx = canvas.getContext('2d');
    var r = rand(strip ? 7 : 11);
    var n = strip ? 90 : 190, k = strip ? 4 : 6;
    var centers = [], pts = [], w = 0, h = 0, dpr = 1, raf = 0, visible = true, t0 = performance.now();

    for (var c = 0; c < k; c++) centers.push({ x: (strip ? .3 : .56) + (strip ? .6 : .38) * r(), y: .2 + .6 * r(), s: .04 + .035 * r() });
    for (var i = 0; i < n; i++) {
      var cl = i % k;
      pts.push({
        c: cl,
        sx: .25 + .75 * r(), sy: r(),
        tx: centers[cl].x + gauss(r) * centers[cl].s, ty: centers[cl].y + gauss(r) * centers[cl].s * 1.3,
        ph: r() * 6.283, sp: .3 + r() * .5, rad: (strip ? 1 : 1.3) + r() * (strip ? 1.2 : 1.6)
      });
    }
    // two nearest same-cluster neighbours, drawn as faint edges once the cluster forms
    pts.forEach(function (p, a) {
      var best = [];
      pts.forEach(function (q, b) {
        if (a === b || q.c !== p.c) return;
        best.push([(p.tx - q.tx) * (p.tx - q.tx) + (p.ty - q.ty) * (p.ty - q.ty), b]);
      });
      best.sort(function (x, y) { return x[0] - y[0]; });
      p.nb = best.slice(0, 2).map(function (x) { return x[1]; });
    });

    function size() {
      var b = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = b.width; h = b.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }

    function frame(now) {
      var period = 16000, t = ((now - t0) % period) / period;
      // 0-.35 settle, .35-.75 hold, .75-1 loosen
      var m = t < .35 ? ease(t / .35) : t < .75 ? 1 : 1 - ease((t - .75) / .25) * .85;
      if (still) m = 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var sec = now / 1000, xy = [];
      pts.forEach(function (p) {
        var wob = still ? 0 : .008;
        var x = p.sx + (p.tx - p.sx) * m + Math.sin(sec * p.sp + p.ph) * wob;
        var y = p.sy + (p.ty - p.sy) * m + Math.cos(sec * p.sp * .8 + p.ph) * wob;
        xy.push([x * w, y * h]);
      });
      ctx.lineWidth = 1;
      pts.forEach(function (p, a) {
        ctx.strokeStyle = COLORS[p.c];
        ctx.globalAlpha = .18 * m * m;
        p.nb.forEach(function (b) {
          ctx.beginPath(); ctx.moveTo(xy[a][0], xy[a][1]); ctx.lineTo(xy[b][0], xy[b][1]); ctx.stroke();
        });
      });
      pts.forEach(function (p, a) {
        ctx.fillStyle = COLORS[p.c];
        ctx.globalAlpha = .35 + .4 * m;
        ctx.beginPath(); ctx.arc(xy[a][0], xy[a][1], p.rad, 0, 6.283); ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }

    function start() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
    size(); start();
    window.addEventListener('resize', function () { size(); start(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(canvas);
    }
  }
  document.querySelectorAll('canvas.cloud').forEach(function (c) { Cloud(c); });

  /* ---- fade in figures, photos and sections as they scroll into view ---- */
  if (!still && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('.area-fig, .person, .study, .join-way, .news-list li, .pub, .slider, .fade-stack');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen: no fade
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---- home: cross-fading research figures ---- */
  var stack = document.querySelector('.fade-stack');
  if (stack) {
    var figs = stack.querySelectorAll('figure'), dots = stack.querySelector('.fade-dots'), i = 0, timer;
    figs.forEach(function (_, n) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Show figure ' + (n + 1));
      b.addEventListener('click', function () { show(n); restart(); });
      dots.appendChild(b);
    });
    function show(n) {
      i = (n + figs.length) % figs.length;
      figs.forEach(function (f, m) { f.classList.toggle('is-active', m === i); });
      dots.querySelectorAll('button').forEach(function (d, m) { d.setAttribute('aria-current', m === i ? 'true' : 'false'); });
    }
    function restart() { if (still) return; clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 5500); }
    stack.addEventListener('mouseenter', function () { clearInterval(timer); });
    stack.addEventListener('mouseleave', restart);
    show(0); restart();
  }
})();

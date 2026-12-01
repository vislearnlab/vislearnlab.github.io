// Simple cross-fading sliders (People photos, home page recent-work figures).
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.slider').forEach(function (root) {
    var slides = root.querySelectorAll('.slide');
    var dots = root.querySelector('.slider-dots');
    var i = 0, timer = null;
    var delay = root.classList.contains('pub-slider') ? 7000 : 6000;

    slides.forEach(function (_, k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show slide ' + (k + 1));
      b.addEventListener('click', function () { show(k); restart(); });
      dots.appendChild(b);
    });

    function show(k) {
      i = (k + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        var on = n === i;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        s.querySelectorAll('a').forEach(function (a) { a.tabIndex = on ? 0 : -1; });
      });
      dots.querySelectorAll('button').forEach(function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
      root.dispatchEvent(new CustomEvent('slider:change', { detail: i }));
    }
    function restart() {
      if (still) return;
      clearInterval(timer);
      timer = setInterval(function () { show(i + 1); }, delay);
    }
    root.querySelector('.prev').addEventListener('click', function () { show(i - 1); restart(); });
    root.querySelector('.next').addEventListener('click', function () { show(i + 1); restart(); });
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', restart);
    root.addEventListener('focusin', function () { clearInterval(timer); });
    // other scripts can jump the slider (photos page section buttons)
    root.addEventListener('slider:go', function (e) { show(e.detail); restart(); });
    show(0);
    restart();
  });
})();

// Simple cross-fading photo slider for the People page.
(function () {
  var root = document.querySelector('.slider');
  if (!root) return;
  var slides = root.querySelectorAll('.slide');
  var dots = root.querySelector('.slider-dots');
  var i = 0, timer = null;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  slides.forEach(function (_, k) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Show photo ' + (k + 1));
    b.addEventListener('click', function () { show(k); restart(); });
    dots.appendChild(b);
  });

  function show(k) {
    i = (k + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
    dots.querySelectorAll('button').forEach(function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
  }
  function restart() {
    if (still) return;
    clearInterval(timer);
    timer = setInterval(function () { show(i + 1); }, 6000);
  }
  root.querySelector('.prev').addEventListener('click', function () { show(i - 1); restart(); });
  root.querySelector('.next').addEventListener('click', function () { show(i + 1); restart(); });
  root.addEventListener('mouseenter', function () { clearInterval(timer); });
  root.addEventListener('mouseleave', restart);
  show(0);
  restart();
})();

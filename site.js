// Visual Learning Lab: fade figures and sections in as they scroll into view.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- fade in figures, photos and cards as they scroll into view ---- */
  if (!still && 'IntersectionObserver' in window) {
    var targets = [].slice.call(document.querySelectorAll('.area-fig, .person, .study, .join-way, .slider'));
    // home figures fade in on load
    document.querySelectorAll('.home-figs figure').forEach(function (el) {
      el.classList.add('reveal');
      setTimeout(function () { el.classList.add('is-in'); }, 60);
    });
    var pending = targets.filter(function (el) { return el.getBoundingClientRect().top > window.innerHeight; });
    pending.forEach(function (el) { el.classList.add('reveal'); });
    // show everything at or above the bottom of the view, so jumps (anchors, find) never leave gaps
    var check = function () {
      pending = pending.filter(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight - 40) { el.classList.add('is-in'); return false; }
        return true;
      });
      if (!pending.length) window.removeEventListener('scroll', onScroll);
    };
    var ticking = false;
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; check(); }); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }
})();

// Enlarge a figure: links with class "zoom" open their image in a full-screen viewer.
// Click the image to switch between fit-to-screen and full size (scroll to pan); Esc or × closes.
(function () {
  var box, img, closeBtn, lastFocus;
  function build() {
    box = document.createElement('div');
    box.className = 'zoom-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.hidden = true;
    box.innerHTML = '<button type="button" class="zoom-close" aria-label="Close">×</button><div class="zoom-stage"><img alt=""></div>';
    document.body.appendChild(box);
    img = box.querySelector('img'); closeBtn = box.querySelector('.zoom-close');
    closeBtn.addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('zoom-stage')) close(); });
    img.addEventListener('click', function () { box.classList.toggle('is-full'); });
    document.addEventListener('keydown', function (e) { if (!box.hidden && e.key === 'Escape') close(); });
  }
  function open(a) {
    if (!box) build();
    lastFocus = a; var inner = a.querySelector('img');
    img.src = a.getAttribute('href'); img.alt = inner ? inner.alt : '';
    box.classList.remove('is-full'); box.hidden = false; document.documentElement.classList.add('zoom-open'); closeBtn.focus();
  }
  function close() {
    box.hidden = true; document.documentElement.classList.remove('zoom-open'); if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.zoom');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); open(a);
  });
})();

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

// Normal mode experience: a card of postage stamps. When the card scrolls into view the stamps
// are stuck on one after another,  Shown at once with reduced motion.
(() => {
  'use strict';
  const wrap = document.querySelector('.stamps');
  if (!wrap) return;
  const stamps = [...wrap.querySelectorAll('.stamp')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  wrap.classList.add('armed');
  const io = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    io.disconnect();
    stamps.forEach(s => s.classList.add('in'));
  }, { threshold: 0.25 });
  io.observe(wrap.querySelector('.stamp-list'));
})();

// Kind words: notes clipped to a sagging line. They drop on when the section
// scrolls in, sway a little in a breeze, and swing when clicked. No hover effect.
(() => {
  const hang = document.querySelector('.hang');
  if (!hang) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // "Read more" only on notes whose text is clipped
  hang.querySelectorAll('.quote').forEach(q => {
    const body = q.querySelector('.quote-body'), btn = q.querySelector('.quote-more');
    if (body.scrollHeight <= body.clientHeight + 4) return;
    body.classList.add('clamped');
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const open = q.classList.toggle('open');
      body.style.maxHeight = open ? body.scrollHeight + 'px' : '';
      btn.textContent = open ? 'Show less' : 'Read more';
      kick(q.closest('.hang-item'), open ? 40 : -40);
    });
  });

  const items = [...hang.querySelectorAll('.hang-item')].map((el, i) => ({
    el, swing: el.querySelector('.hang-swing'), rest: +el.dataset.tilt || 0, i, a: 0, v: 0,
  }));
  const byEl = new Map(items.map(it => [it.el, it]));
  function kick(el, v) { const it = byEl.get(el); if (it) it.v += v; }

  if (still) { hang.classList.add('in'); return; }

  const K = 38, C = 1.9, MAX = 16;   // spring, damping (deg units), swing limit
  let running = false, last = 0, seen = false;

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, .05);
    last = now;
    const t = now / 1000;
    for (const it of items) {
      const breeze = .7 * Math.sin(t * .9 + it.i * 1.7) + .35 * Math.sin(t * 2.3 + it.i);
      it.v += (-K * (it.a - breeze) - C * it.v) * dt;
      it.a = Math.max(-MAX, Math.min(MAX, it.a + it.v * dt));
      it.swing.style.transform = `rotate(${(it.rest + it.a).toFixed(2)}deg)`;
    }
    requestAnimationFrame(frame);
  }

  // clicking a note gives it a swing
  items.forEach(it => {
    it.el.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const r = it.el.getBoundingClientRect();
      it.v += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 60;
    });
  });

  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      if (!seen) {
        seen = true;
        hang.classList.add('in');
        // each note lands with a swing, one after another
        items.forEach(it => setTimeout(() => { it.v += (it.i % 2 ? -1 : 1) * 70; }, 150 + it.i * 120));
      }
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    } else running = false;
  }, { threshold: .15 }).observe(hang);
})();

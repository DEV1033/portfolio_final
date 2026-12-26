// Normal mode hero: blue blobs drift behind the headline (CSS), one blob trails
// the pointer, the top bar shows my local time, and the bars beside it switch the page sounds.
(() => {
  const hero = document.querySelector('main .hero');
  if (!hero) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── local time ──
  const clock = hero.querySelector('.hero-time');
  const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: clock.dataset.tz || undefined });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 15000);

  // ── pause the blobs while the hero is off screen ──
  new IntersectionObserver(([e]) => hero.classList.toggle('off', !e.isIntersecting)).observe(hero);

  // ── a blob that trails the pointer ──
  const bg = hero.querySelector('.hero-bg'), bp = hero.querySelector('.bp');
  if (!still && matchMedia('(pointer: fine)').matches) {
    let tx = .5, ty = .45, x = tx, y = ty, raf = 0;
    const step = () => {
      x += (tx - x) * .06; y += (ty - y) * .06;
      bp.style.transform = `translate(${(x * 100).toFixed(2)}cqw, ${(y * 100).toFixed(2)}cqh) translate(-50%, -50%)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .001 ? requestAnimationFrame(step) : 0;
    };
    hero.addEventListener('pointermove', e => {
      const r = bg.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width; ty = Math.min(1, (e.clientY - r.top) / r.height);
      if (!raf) raf = requestAnimationFrame(step);
    });
    step();
  }

  // ── sound bars: mirror and drive the sidebar's sound switch ──
  const btn = hero.querySelector('.hero-sound');
  const side = document.getElementById('sound-btn');
  const sync = () => btn.setAttribute('aria-pressed', side ? side.getAttribute('aria-pressed') : 'false');
  if (btn && side) {
    btn.addEventListener('click', () => side.click());
    new MutationObserver(sync).observe(side, { attributes: true, attributeFilter: ['aria-pressed'] });
    sync();
  } else if (btn) btn.hidden = true;

  // ── phones and tablets: the menu button sits beside the sound bars, as a plain white icon ──
  const menu = document.querySelector('.menu-btn');
  const top = document.querySelector('.top');
  const right = hero.querySelector('.hero-right');
  if (menu && top && right) {
    const mq = matchMedia('(max-width: 999px)');
    const place = () => (mq.matches ? right.append(menu) : top.append(menu));
    mq.addEventListener('change', place);
    place();
  }
})();

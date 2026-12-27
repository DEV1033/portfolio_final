// Normal mode hero: the top bar shows my local time, and the bars beside it switch the page sounds.
// (The flowing blue background is drawn by js/fluid.js.)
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

  // ── mark the hero as off screen (pauses the cloud drift) ──
  new IntersectionObserver(([e]) => hero.classList.toggle('off', !e.isIntersecting)).observe(hero);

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

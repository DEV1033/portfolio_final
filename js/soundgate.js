// Normal mode welcome: every time the page loads, a short screen (written into normal.html so it
// shows instantly, and animated in by CSS) invites the visitor to turn
// the background sound on (browsers only allow sound after a click, so this click is the one
// that starts it). After they choose, a small hint points at the sound bars in the hero, where
// they can switch it on or off at any time. Esc, or "Continue without sound", skips it.
(() => {
  'use strict';
  const gate = document.querySelector('.sg');
  const sounds = window.NormalSounds;
  const sideBtn = document.getElementById('sound-btn');
  const unlock = () => { gate?.remove(); document.documentElement.classList.remove('sg-lock'); };
  if (!gate) return unlock();
  if (!sounds || !sideBtn) return unlock(); // no sound support: let them straight in
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onBtn = gate.querySelector('.sg-on');
  onBtn.focus({ preventScroll: true });

  // go through the sidebar switch, so its label and the hero bars stay in step
  const want = on => { if (sounds.muted === on) sideBtn.click(); };

  let done = false;
  function choose(on) {
    if (done) return;
    done = true;
    want(on);
    const card = gate.querySelector('.sg-card');
    if (!calm) {
      card.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-12px) scale(.96)', filter: 'blur(6px)' }],
        { duration: 420, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'both' });
      gate.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 80, easing: 'ease-in', fill: 'both' });
    }
    setTimeout(() => {
      unlock();
      hint(on);
    }, calm ? 0 : 600);
  }
  onBtn.addEventListener('click', () => choose(true));
  gate.querySelector('.sg-off').addEventListener('click', () => choose(false));
  addEventListener('keydown', e => { if (!done && e.key === 'Escape') choose(false); });
  // keep keyboard focus inside the welcome screen
  gate.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const btns = [...gate.querySelectorAll('button')];
    const i = btns.indexOf(document.activeElement);
    e.preventDefault();
    btns[(i + (e.shiftKey ? btns.length - 1 : 1)) % btns.length].focus();
  });

  // step two: point at the hero's sound bars for a few seconds
  function hint(on) {
    const bars = document.querySelector('.hero-sound');
    if (!bars || bars.hidden) return;
    const r = bars.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const tip = document.createElement('div');
    tip.className = 'sg-tip';
    tip.setAttribute('role', 'status');
    const verb = matchMedia('(pointer: fine)').matches ? 'Click' : 'Tap';
    tip.textContent = on ? `Sound is on. ${verb} here to turn it off.` : `Sound is off. ${verb} here to turn it on.`;
    document.body.append(tip);
    const w = tip.offsetWidth;
    const left = Math.min(Math.max(12, r.left + r.width / 2 - w + 22), innerWidth - w - 12);
    tip.style.left = left + scrollX + 'px';
    tip.style.top = r.bottom + 12 + scrollY + 'px';
    tip.style.setProperty('--arrow', `${r.left + r.width / 2 - left}px`);
    bars.classList.add('sg-ping');
    requestAnimationFrame(() => tip.classList.add('in'));
    const bye = () => {
      tip.classList.remove('in');
      bars.classList.remove('sg-ping');
      setTimeout(() => tip.remove(), 300);
      removeEventListener('pointerdown', bye);
    };
    setTimeout(bye, 5000);
    setTimeout(() => addEventListener('pointerdown', bye, { once: true }), 50);
  }
})();

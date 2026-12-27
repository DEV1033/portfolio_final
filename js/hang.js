// Kind words: shiny blue testimonial stamps.
// - All stamps are the same height; long notes are cut short and "Read more" opens the full
//   note in a pop-up.
// - With a mouse, a stamp tilts towards the pointer and a holographic sheen and glare slide
//   across it. On phones the stamps tilt with the gyroscope instead (iPhones ask for
//   permission on the first tap). Reduced motion: no tilt, the stamps stay flat.
(() => {
  'use strict';
  const list = document.querySelector('.kw');
  if (!list) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const MAX = 11; // degrees of tilt

  // ── tilt + shine ──
  // each stamp eases towards its target tilt every frame, so motion stays smooth
  const fx = new Map();
  function track(el) {
    const s = { el, rx: 0, ry: 0, tx: 0, ty: 0, mx: 50, my: 50, tmx: 50, tmy: 50, on: 0, ton: 0, raf: 0 };
    fx.set(el, s);
    return s;
  }
  function frame(s) {
    s.raf = 0;
    const k = 0.14;
    s.rx += (s.tx - s.rx) * k; s.ry += (s.ty - s.ry) * k;
    s.mx += (s.tmx - s.mx) * k; s.my += (s.tmy - s.my) * k;
    s.on += (s.ton - s.on) * k;
    const st = s.el.style;
    st.transform = `perspective(900px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) scale(${(1 + s.on * 0.025).toFixed(4)})`;
    st.setProperty('--mx', s.mx.toFixed(1) + '%');
    st.setProperty('--my', s.my.toFixed(1) + '%');
    st.setProperty('--on', s.on.toFixed(3));
    const busy = Math.abs(s.tx - s.rx) + Math.abs(s.ty - s.ry) + Math.abs(s.tmx - s.mx) + Math.abs(s.tmy - s.my) + Math.abs(s.ton - s.on) > 0.05;
    if (busy) s.raf = requestAnimationFrame(() => frame(s));
  }
  const kick = s => { if (!s.raf) s.raf = requestAnimationFrame(() => frame(s)); };
  // x, y: where the pointer is across the stamp, 0..1
  function aim(s, x, y, on) {
    s.ty = (x - 0.5) * 2 * MAX;
    s.tx = -(y - 0.5) * 2 * MAX;
    s.tmx = x * 100; s.tmy = y * 100;
    s.ton = on;
    s.el.classList.add('hot'); // hand the sheen over from the idle drift to the pointer
    kick(s);
  }
  const rest = s => { s.tx = s.ty = 0; s.tmx = s.tmy = 50; s.ton = 0; kick(s); setTimeout(() => { if (!s.ton) s.el.classList.remove('hot'); }, 900); };

  function wire(el) {
    const s = track(el);
    if (calm) return;
    if (fine) {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        aim(s, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 1);
      });
      el.addEventListener('pointerleave', () => rest(s));
    }
  }
  list.querySelectorAll('.kw-stamp').forEach(wire);

  // phones: tilt every stamp with the gyroscope
  if (!fine && !calm && 'DeviceOrientationEvent' in window) {
    let base = null;
    const onTilt = e => {
      if (e.beta == null || e.gamma == null) return;
      base ??= { b: e.beta, g: e.gamma };
      const x = Math.max(0, Math.min(1, 0.5 + (e.gamma - base.g) / 50));
      const y = Math.max(0, Math.min(1, 0.5 + (e.beta - base.b) / 50));
      fx.forEach(s => aim(s, x, y, 0.7));
    };
    const listen = () => addEventListener('deviceorientation', onTilt, { passive: true });
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      // iPhone: needs a tap to ask
      list.addEventListener('click', () => {
        DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') listen(); }).catch(() => {});
      }, { once: true });
    } else listen();
  }

  // ── read more → pop-up ──
  function open(fig) {
    const pop = document.createElement('div');
    pop.className = 'kw-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-modal', 'true');
    pop.setAttribute('aria-label', `Note from ${fig.querySelector('figcaption b')?.textContent || ''}`);
    pop.innerHTML = `<div class="kw-pop-back"></div>
      <div class="kw-stamp kw-big"><div class="kw-paper">${fig.outerHTML}</div></div>
      <button class="kw-pop-x" type="button" aria-label="Close">×</button>`;
    const big = pop.querySelector('.kw-big');
    big.querySelector('.quote-more')?.remove();
    big.querySelector('.quote-body').classList.remove('clamped');
    document.body.append(pop);
    document.documentElement.classList.add('kw-pop-on');
    wire(big);
    if (!calm) {
      pop.querySelector('.kw-pop-back').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out', fill: 'both' });
      big.animate([{ opacity: 0, translate: '0 24px', scale: '.92' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 560, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' });
    }
    const x = pop.querySelector('.kw-pop-x');
    x.focus({ preventScroll: true });
    let closing = false;
    const close = () => {
      if (closing) return;
      closing = true;
      removeEventListener('keydown', esc);
      const done = () => { pop.remove(); fx.delete(big); document.documentElement.classList.remove('kw-pop-on'); fig.querySelector('.quote-more')?.focus({ preventScroll: true }); };
      if (calm) return done();
      pop.querySelector('.kw-pop-back').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-in', fill: 'both' });
      big.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.95' }], { duration: 280, easing: 'ease-in', fill: 'both' }).onfinish = done;
    };
    const esc = e => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', esc);
    x.addEventListener('click', close);
    pop.querySelector('.kw-pop-back').addEventListener('click', close);
  }

  // the stamps are a fixed 3:4 shape; notes that don't fit are faded out and get "Read more"
  const quotes = [...list.querySelectorAll('.quote')];
  quotes.forEach(q => q.querySelector('.quote-more').addEventListener('click', e => { e.stopPropagation(); open(q); }));
  function fit() {
    quotes.forEach(q => {
      const body = q.querySelector('.quote-body'), btn = q.querySelector('.quote-more');
      // measure with the link hidden, so its own height doesn't decide the answer
      btn.hidden = true;
      body.classList.remove('clamped');
      const cut = body.scrollHeight > body.clientHeight + 2;
      body.classList.toggle('clamped', cut);
      btn.hidden = !cut;
    });
  }
  fit();
  document.fonts?.ready.then(fit);
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fit, 150); });
})();

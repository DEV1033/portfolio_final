// Normal mode "View all": every clip on an endless white canvas you can drag around.
// The clips sit on one big tile that wraps in both directions, so dragging never runs out,
// and "A yard of what I've been doing for fun" sits in the middle. Clicking a clip (without
// dragging) opens the same pop-up as the Playground (js/playpop.js), with a line on what it shows.
// Drag with the mouse, a finger or a trackpad; arrow keys pan; Esc or × closes.
(() => {
  'use strict';
  const N = (window.CONTENT && window.CONTENT.normal) || {};
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mod = (a, n) => ((a % n) + n) % n;
  let yard = null;

  const clips = () => [...(N.playground || []), ...(N.yardMore || [])];

  function build() {
    const el = document.createElement('div');
    el.className = 'yard';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', "Playground: everything I've made for fun");
    el.innerHTML = `<div class="yard-world">
        <div class="yard-node yard-title"><p class="label">PLAYGROUND</p><h2>A yard of what I've been doing for fun</h2><p class="yard-sub">Drag around · click any clip</p></div>
        ${clips().map((c, i) => `<div class="yard-node yard-item" data-i="${i}"><figure class="play">
          <button class="play-media" type="button" aria-label="Open ${esc(c.name)} larger">${c.img
            ? `<img src="${esc(c.img)}" alt="" width="1000" height="750" loading="lazy" decoding="async" draggable="false">`
            : `<video src="${esc(c.src)}" ${c.poster ? `poster="${esc(c.poster)}"` : ''} muted loop playsinline preload="metadata"></video>`}</button>
          <figcaption><b>${esc(c.name)}</b><span class="play-desc">${esc(c.desc || '')}</span><span class="play-what">${esc(c.what || '')}</span>${c.href
            ? `<a class="play-end" href="${esc(c.href)}" target="_blank" rel="noopener">${esc(c.link || 'Visit')}</a>`
            : `<span class="play-end">${esc(c.year || '')}</span>`}</figcaption>
        </figure></div>`).join('')}
      </div>
      <button class="yard-x" type="button" aria-label="Close">×</button>
      <p class="yard-hint" aria-hidden="true">drag to explore</p>`;
    return el;
  }

  function open(fromBtn) {
    if (yard) return;
    const el = build();
    document.body.append(el);
    document.documentElement.classList.add('yard-on');

    const nodes = [...el.querySelectorAll('.yard-node')];
    const state = { el, nodes, fromBtn, px: 0, py: 0, vx: 0, vy: 0, raf: 0, tile: null, io: null };
    yard = state;

    layout();
    draw();

    // play only the clips that are on screen
    state.io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }), { threshold: 0.01 });
    el.querySelectorAll('.yard-item img').forEach(im => im.addEventListener('load', () => { measure(); draw(); }, { once: true }));
    el.querySelectorAll('video').forEach(v => {
      state.io.observe(v);
      v.addEventListener('loadedmetadata', () => { measure(); draw(); }, { once: true });
    });

    // entrance: the canvas fades in, then the clips rise in one after another
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 150 : 380, easing: 'ease', fill: 'both' });
    if (!calm) nodes.forEach((n, i) => n.firstElementChild.animate(
      [{ opacity: 0, transform: 'translateY(18px) scale(.96)' }, { opacity: 1, transform: 'none' }],
      { duration: 620, delay: 120 + Math.min(i, 16) * 40, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' }));

    wire(state);
    el.querySelector('.yard-x').focus({ preventScroll: true });
  }

  function close() {
    const s = yard;
    if (!s || s.closing) return;
    s.closing = true;
    cancelAnimationFrame(s.raf);
    s.io.disconnect();
    const a = s.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 120 : 260, easing: 'ease', fill: 'both' });
    a.onfinish = () => {
      s.el.remove();
      document.querySelector('.lb')?.remove();  // a pop-up still open (e.g. a sidebar link was clicked)
      document.documentElement.classList.remove('lb-on');
      document.documentElement.classList.remove('yard-on');
      removeEventListener('keydown', s.onKey);
      s.ro?.disconnect();
      document.getElementById('side')?.removeEventListener('click', s.onSide);
      s.fromBtn?.focus({ preventScroll: true });
      yard = null;
    };
  }

  // ── where things sit: a 4 × 4 grid on one tile, title in the middle cell, clips around it ──
  function layout() {
    // sized to the canvas itself, which sits beside the sidebar on desktop
    const s = yard, VW = s.el.clientWidth, VH = s.el.clientHeight, small = VW < 640;
    // a 6 × 6 grid: the title in one cell, up to 35 posts around it
    const G = 6;
    const TW = Math.max(VW + (small ? 560 : 780), G * (small ? 330 : 500));
    const TH = Math.max(VH + (small ? 440 : 580), G * (small ? 280 : 400));
    const cw = TW / G, ch = TH / G;
    s.tile = { TW, TH };
    // slots nearest the title first; the clips fill them in order (Playground clips closest)
    const slots = [];
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) if (!(i === G / 2 && j === G / 2)) slots.push({ i: i - G / 2, j: j - G / 2 });
    slots.sort((a, b) => Math.hypot(a.i * 1.2, a.j) - Math.hypot(b.i * 1.2, b.j));
    const rnd = k => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const heights = small ? [150, 180, 140, 170, 160] : [220, 260, 200, 245, 230];
    s.nodes.forEach(n => {
      if (n.classList.contains('yard-title')) { n._x = 0; n._y = 0; return; }
      const k = +n.dataset.i, slot = slots[k];
      // a little scatter, pushed away from the title on the cells right next to it
      let jx = (rnd(k) - 0.5) * 0.36 * cw, jy = (rnd(k + 9) - 0.5) * 0.3 * ch;
      if (slot.j === 0) jx = Math.sign(slot.i) * Math.abs(jx);
      if (slot.i === 0) jy = Math.sign(slot.j) * Math.abs(jy);
      n._x = slot.i * cw + jx;
      n._y = slot.j * ch + jy;
      n._h = heights[k % heights.length];
      n.querySelector('video, img').style.height = n._h + 'px';
    });
    measure();
  }
  function measure() {
    yard?.nodes.forEach(n => { n._w = n.offsetWidth; n._hh = n.offsetHeight; });
  }

  // ── paint: each node at its wrapped spot, centred on its world point ──
  function draw() {
    const s = yard;
    if (!s) return;
    const { TW, TH } = s.tile, cx = s.el.clientWidth / 2, cy = s.el.clientHeight / 2;
    for (const n of s.nodes) {
      // the clips repeat as you drag; the title exists only once, at the middle of the canvas
      const once = n.classList.contains('yard-title');
      const x = once ? s.px : mod(n._x + s.px + TW / 2, TW) - TW / 2, y = once ? s.py : mod(n._y + s.py + TH / 2, TH) - TH / 2;
      n.style.transform = `translate3d(${(cx + x - n._w / 2).toFixed(1)}px, ${(cy + y - n._hh / 2).toFixed(1)}px, 0)`;
    }
    s.el.style.backgroundPosition = `${s.px.toFixed(1)}px ${s.py.toFixed(1)}px`;
  }

  // a gentle glide after letting go
  function glide() {
    const s = yard;
    if (!s) return;
    s.vx *= 0.93; s.vy *= 0.93;
    s.px += s.vx; s.py += s.vy;
    draw();
    if (Math.abs(s.vx) + Math.abs(s.vy) > 0.15) s.raf = requestAnimationFrame(glide);
  }
  // a smooth pan to an offset (arrow keys)
  function panBy(dx, dy) {
    const s = yard;
    cancelAnimationFrame(s.raf);
    const x0 = s.px, y0 = s.py, t0 = performance.now(), D = calm ? 1 : 360;
    const step = t => {
      const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      s.px = x0 + dx * e; s.py = y0 + dy * e;
      draw();
      if (k < 1) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }

  function wire(s) {
    const el = s.el;
    const popupOpen = () => !!document.querySelector('.lb');
    let down = null, moved = false, last = null;

    el.addEventListener('pointerdown', e => {
      if (popupOpen() || e.button !== 0 || e.target.closest('.yard-x, a')) return;
      cancelAnimationFrame(s.raf);
      down = { x: e.clientX, y: e.clientY, id: e.pointerId };
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
      moved = false; s.vx = s.vy = 0;
    });
    el.addEventListener('pointermove', e => {
      if (!down || e.pointerId !== down.id) return;
      if (!moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) {
        moved = true;
        el.setPointerCapture(e.pointerId);
        el.classList.add('is-dragging');
      }
      if (!moved) return;
      const now = performance.now(), dx = e.clientX - last.x, dy = e.clientY - last.y, dt = Math.max(1, now - last.t);
      s.px += dx; s.py += dy;
      s.vx = dx * (16 / dt); s.vy = dy * (16 / dt);
      last = { x: e.clientX, y: e.clientY, t: now };
      draw();
    });
    const up = e => {
      if (!down || e.pointerId !== down.id) return;
      down = null;
      el.classList.remove('is-dragging');
      if (moved && !calm && performance.now() - last.t < 80) s.raf = requestAnimationFrame(glide);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    // a drag is not a click: stop it before the pop-up (which listens on document) sees it
    el.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);

    el.addEventListener('wheel', e => {
      if (popupOpen()) return;
      e.preventDefault();
      cancelAnimationFrame(s.raf);
      const k = e.deltaMode === 1 ? 16 : 1;
      s.px -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k;
      s.py -= (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k;
      draw();
    }, { passive: false });

    el.querySelector('.yard-x').addEventListener('click', close);
    s.onKey = e => {
      if (popupOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      const d = 220, m = { ArrowLeft: [d, 0], ArrowRight: [-d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }[e.key];
      if (m) { e.preventDefault(); panBy(...m); }
    };
    s.onResize = () => { layout(); draw(); };
    addEventListener('keydown', s.onKey);
    // the canvas changes size with the window and when the sidebar is collapsed or expanded
    s.ro = new ResizeObserver(s.onResize); s.ro.observe(el);
    // a sidebar link closes the canvas and goes to its section as usual
    s.onSide = e => { if (e.target.closest('#side a[href^="#"]')) close(); };
    document.getElementById('side')?.addEventListener('click', s.onSide);
  }

  window.Yard = { open, close };
})();

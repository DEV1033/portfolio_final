// Normal mode cursor: a robotic targeting reticle in place of the mouse pointer.
// A centre dot and hairlines track the pointer exactly; four corner brackets trail behind
// and, over anything clickable, slide out to lock onto it ("LOCK" in the readout).
// A click squeezes the brackets. Text fields keep the normal text cursor.
// Only for a mouse or trackpad: touch screens keep their usual behaviour.
(() => {
  'use strict';
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CLICKABLE = 'a, button, [role="button"], label, select, summary, .play-media, .proj, [data-open]';
  const TEXT = 'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, [contenteditable="true"]';
  const IDLE = 30; // bracket box size when not locked

  const rt = document.createElement('div');
  rt.className = 'rt';
  rt.setAttribute('aria-hidden', 'true');
  rt.innerHTML = `<div class="rt-aim"><i class="rt-h"></i><i class="rt-v"></i><i class="rt-dot"></i></div>
    <div class="rt-box"><i></i><i></i><i></i><i></i></div>
    <div class="rt-read"></div>`;
  document.body.append(rt);
  document.body.classList.add('rt-on');
  const aim = rt.querySelector('.rt-aim'), box = rt.querySelector('.rt-box'), read = rt.querySelector('.rt-read');

  let mx = innerWidth / 2, my = innerHeight / 2, seen = false;
  // the box: where it is now (x, y, w, h) and where it is heading
  const cur = { x: mx, y: my, w: IDLE, h: IDLE }, goal = { ...cur };
  let lockEl = null, press = 1, raf = 0;

  const pad = n => String(Math.max(0, Math.round(n))).padStart(4, '0');

  function aimAt(e) {
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; Object.assign(cur, { x: mx, y: my }); rt.classList.add('show'); }
    const t = e.target instanceof Element ? e.target : null;
    rt.classList.toggle('text', !!t?.closest(TEXT));
    lockEl = t && !t.closest(TEXT) ? t.closest(CLICKABLE) : null;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function frame() {
    raf = 0;
    if (lockEl && lockEl.isConnected) {
      const r = lockEl.getBoundingClientRect();
      // big things (cards, videos) get a lock just around the pointer rather than the whole block
      if (r.width > 420 || r.height > 300) Object.assign(goal, { x: mx, y: my, w: 64, h: 64 });
      else Object.assign(goal, { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width + 14, h: r.height + 12 });
      rt.classList.add('lock');
    } else {
      Object.assign(goal, { x: mx, y: my, w: IDLE, h: IDLE });
      rt.classList.remove('lock');
    }
    const k = calm ? 1 : 0.22;
    let moving = false;
    for (const p of ['x', 'y', 'w', 'h']) {
      const d = goal[p] - cur[p];
      cur[p] += d * k;
      if (Math.abs(d) > 0.3) moving = true; else cur[p] = goal[p];
    }
    press += (1 - press) * 0.2;
    if (Math.abs(1 - press) > 0.002) moving = true;
    aim.style.transform = `translate(${mx}px, ${my}px)`;
    box.style.transform = `translate(${cur.x}px, ${cur.y}px) scale(${press})`;
    box.style.width = cur.w + 'px';
    box.style.height = cur.h + 'px';
    read.style.transform = `translate(${mx + 18}px, ${my + 16}px)`;
    read.textContent = `${rt.classList.contains('lock') ? 'LOCK' : 'X' + pad(mx)} · ${rt.classList.contains('lock') ? 'TGT' : 'Y' + pad(my)}`;
    if (moving) raf = requestAnimationFrame(frame);
  }

  addEventListener('pointermove', aimAt, { passive: true });
  addEventListener('pointerdown', () => { press = 0.78; rt.classList.add('fire'); if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  addEventListener('pointerup', () => rt.classList.remove('fire'), { passive: true });
  // keep a lock in place while the page scrolls under a still mouse
  addEventListener('scroll', () => { if (seen && !raf) raf = requestAnimationFrame(frame); }, { passive: true });
  document.addEventListener('pointerleave', () => rt.classList.remove('show'));
  document.addEventListener('pointerenter', () => { if (seen) rt.classList.add('show'); });
})();

// Normal mode hero: a radar sweeps round, and each time it passes one of the words
// in CONTENT.normal.radar, that word pings (a dot with its label underneath), then fades before
// the next lap. Each lap every word moves to a new spot inside the visible part of the radar.
// Reduced motion: no sweep; the words simply sit on the radar.
(() => {
  'use strict';
  const radar = document.querySelector('.radar');
  const words = window.CONTENT?.normal?.radar || [];
  if (!radar || !words.length) return;
  const disc = radar.querySelector('.radar-disc');
  const sweep = radar.querySelector('.radar-sweep');
  const layer = radar.querySelector('.radar-blips');

  const PERIOD = 5600;   // ms for one full turn
  const EDGE = 40;       // keep words this far from the top and bottom (those edges fade out)
  const EDGE_X = 12;     // and this far from the sides
  const rand = (a, b) => a + Math.random() * (b - a);

  // one slot per word; each keeps to its own part of the circle so they spread out
  const slots = words.map((word, i) => {
    const el = document.createElement('div');
    el.className = 'blip';
    el.innerHTML = `<i></i><span>${word.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)}</span>`;
    layer.append(el);
    return { el, base: 300 + (360 / words.length) * i, angle: 0, x: 0, y: 0 };
  });

  // a word's position is the centre of its dot-and-label
  function choose(s) {
    const box = radar.getBoundingClientRect();
    const d = disc.getBoundingClientRect();
    const cx = d.left - box.left + d.width / 2;
    const cy = d.top - box.top + d.height / 2;
    const R = d.width / 2;
    const w = s.el.offsetWidth / 2, h = s.el.offsetHeight;
    // beside the text (wider screens) keep words to the right of where the text ends
    const text = radar.parentElement.querySelector('.hero-text')?.getBoundingClientRect();
    const beside = getComputedStyle(radar).position === 'absolute';
    const left = beside && text ? Math.max(EDGE_X, text.right - box.left + 24) : EDGE_X;
    const right = box.width - (beside ? box.width * 0.12 : EDGE_X);   // the right edge fades out on wide screens
    const top = beside ? EDGE : EDGE_X;                                // on phones only the bottom fades
    // first try this word's own part of the circle, then anywhere; only as a last resort
    // (a small radar on a phone) let it sit near another word
    for (let tries = 0; tries < 120; tries++) {
      const angle = tries < 40 ? s.base + rand(-45, 45) : rand(0, 360);
      const dist = rand(0.22, 0.9);
      const rad = (angle * Math.PI) / 180;
      const x = cx + Math.sin(rad) * R * dist;
      const y = cy - Math.cos(rad) * R * dist;
      if (x - w < left || x + w > right || y - h / 2 < top || y + h / 2 > box.height - EDGE) continue;
      // not on top of another word: where it is showing now, or where it will turn up next
      const near = (ox, oy, ow) => Math.abs(ox - x) < ow + w + 16 && Math.abs(oy - y) < h + 12;
      const clash = slots.some(o => o !== s && ((o.placed && near(o.x, o.y, o.el.offsetWidth / 2)) || (o.shown && near(o.sx, o.sy, o.el.offsetWidth / 2))));
      if (clash && tries < 80) continue;
      Object.assign(s, { angle, x, y, placed: true });
      return;
    }
    // nowhere fits (a very small screen): sit on the radar's centre rather than in a corner
    if (!s.placed) Object.assign(s, { angle: s.base, x: Math.min(right - w, Math.max(left + w, cx)), y: Math.min(box.height - EDGE - h / 2, cy), placed: true });
  }
  const show = s => { s.sx = s.x; s.sy = s.y; s.shown = true; s.el.style.left = `${s.x}px`; s.el.style.top = `${s.y}px`; };

  function ping(s) {
    show(s);
    s.el.classList.remove('ping');
    void s.el.offsetWidth;   // restart the animation
    s.el.classList.add('ping');
    choose(s);                // where it will turn up next lap
  }

  const chooseAll = () => { slots.forEach(s => { s.placed = false; }); slots.forEach(choose); };
  chooseAll();

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    radar.classList.add('still');
    slots.forEach(show);
    addEventListener('resize', () => { chooseAll(); slots.forEach(show); });
    return;
  }
  addEventListener('resize', chooseAll);

  // the sweep runs only while the radar is on screen
  let angle = 0, last = 0, running = false;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(50, now - (last || now));
    last = now;
    const prev = angle;
    angle = (angle + (dt / PERIOD) * 360) % 360;
    sweep.style.transform = `rotate(${angle}deg)`;
    for (const s of slots) {
      const a = ((s.angle % 360) + 360) % 360;
      const crossed = prev <= angle ? prev < a && a <= angle : a > prev || a <= angle;
      if (crossed) ping(s);
    }
    requestAnimationFrame(frame);
  }
  const start = () => { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); else running = false; }).observe(radar);
  } else start();
})();

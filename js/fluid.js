/* Flowing-liquid gradients for Normal mode: the hero's blues and the footer's glowing horizon.
   Each is drawn on a tiny canvas that CSS scales up and blurs (cheap), and the colours are
   pushed around by two layers of slow, swirling waves (domain warping), so the bands roll and
   fold like a slow liquid. Nothing follows the pointer. Each one only runs while it's on screen,
   and stays still when the system asks for reduced motion. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SCALE = 6;   // field pixels are 6×6 screen pixels before the blur

  function makeRamp(stops, lo, hi) {
    const ramp = new Uint8ClampedArray(512 * 3);
    for (let i = 0; i < 512; i++) {
      const d = lo + (i / 511) * (hi - lo);
      let k = 0;
      while (k < stops.length - 2 && d > stops[k + 1][0]) k++;
      const [d0, c0] = stops[k], [d1, c1] = stops[k + 1];
      const t = Math.min(1, Math.max(0, (d - d0) / (d1 - d0)));
      const e = t * t * (3 - 2 * t);
      for (let j = 0; j < 3; j++) ramp[i * 3 + j] = c0[j] + (c1[j] - c0[j]) * e;
    }
    return ramp;
  }

  // host: the element to measure and watch; canvas: where to draw;
  // value(x, y, t, W, H): a number on the ramp for a (warped) point; flow: how far the liquid pushes
  function fluid({ host, canvas, stops, lo, hi, value, flow = 1 }) {
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    const ramp = makeRamp(stops, lo, hi);
    let W = 0, H = 0, fw = 0, fh = 0, img = null;

    function size() {
      const r = host.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      fw = Math.ceil(W / SCALE); fh = Math.ceil(H / SCALE);
      canvas.width = fw; canvas.height = fh;
      img = ctx.createImageData(fw, fh);
    }

    function paint(t) {
      const data = img.data;
      let o = 0;
      for (let y = 0; y < fh; y++) {
        const y0 = y * SCALE + SCALE / 2, v = y0 / H;
        for (let x = 0; x < fw; x++) {
          const x0 = x * SCALE + SCALE / 2, u = x0 / W;
          const qx = Math.sin(u * 5.0 + t * 0.45) + Math.sin(v * 7.0 - t * 0.35 + u * 3.0);
          const qy = Math.cos(u * 4.0 - t * 0.30) + Math.sin(v * 5.0 + t * 0.50 - u * 2.0);
          const rx = Math.sin((u + qy * 0.08) * 9.0 - t * 0.60);
          const ry = Math.cos((v + qx * 0.08) * 8.0 + t * 0.40);
          const h = value(x0 + W * 0.04 * flow * (qx + rx * 0.5), y0 + H * 0.05 * flow * (qy + ry * 0.5), t, W, H);
          const i = Math.min(511, Math.max(0, ((h - lo) / (hi - lo)) * 511 | 0)) * 3;
          data[o++] = ramp[i]; data[o++] = ramp[i + 1]; data[o++] = ramp[i + 2]; data[o++] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    let raf = 0, on = false;
    const t0 = performance.now();
    const frame = now => {
      paint((now - t0) / 1000);
      if (on && !still) raf = requestAnimationFrame(frame);
    };
    size();
    new ResizeObserver(() => { size(); if (!on || still) frame(performance.now()); }).observe(host);
    new IntersectionObserver(([en]) => {
      on = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (on) raf = requestAnimationFrame(frame);
    }).observe(host);
    frame(performance.now());
  }

  // ── hero: the footer's palette (black, blue, orange, yellow) as soft diagonal bands, rolling slowly ──
  const heroBg = document.querySelector('main .hero .hero-bg');
  fluid({
    host: heroBg,
    canvas: heroBg?.querySelector('.hero-fluid'),
    lo: 0, hi: 1.6, flow: 1.6,
    stops: [
      [0.00, [3, 6, 16]], [0.34, [8, 34, 110]], [0.62, [30, 112, 255]], [0.82, [255, 92, 18]],
      [0.88, [255, 168, 48]], [0.94, [255, 104, 22]], [1.10, [36, 120, 255]], [1.36, [10, 40, 120]],
      [1.60, [3, 6, 16]],
    ],
    value: (x, y, t, W, H) => {
      const u = x / W, v = y / H;
      // steeper waves make the warm streaks thinner, so most of the hero stays deep blue
      return 0.62 + 0.7 * Math.sin(u * 3.2 - v * 2.2 + t * 0.18) + 0.45 * Math.sin(v * 4.0 + u * 1.5 - t * 0.12);
    },
  });

  // ── footer: a glowing horizon (yellow-orange rim, blue haze, black sky, dark ground) ──
  const foot = document.querySelector('.ft');
  fluid({
    host: foot,
    canvas: foot?.querySelector('.ft-field'),
    lo: -1, hi: 2,
    stops: [
      [-1.00, [2, 3, 8]], [-0.20, [5, 9, 22]], [-0.04, [60, 40, 40]], [0.00, [255, 214, 120]],
      [0.05, [255, 150, 40]], [0.16, [255, 88, 22]], [0.34, [40, 120, 255]], [0.70, [12, 44, 130]],
      [1.20, [4, 10, 30]], [2.00, [2, 4, 10]],
    ],
    value: (x, y, t, W, H) => {
      const bigR = W * 2.6;                                  // the planet's radius: a wide, gentle curve
      const cx = W * (0.5 + 0.03 * Math.sin(t * 0.11));      // the curve sways a touch side to side
      const cy = H * (0.8 + 0.01 * Math.sin(t * 0.17)) + bigR;   // low: the links sit in the dark sky above it
      return (Math.hypot(x - cx, y - cy) - bigR) / (H * 0.42);
    },
  });
})();

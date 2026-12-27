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

  // ── one glowing horizon, used by both the hero and the footer: yellow-orange rim,
  //    blue haze rising into a black sky, dark ground below ──
  const HORIZON = [
    [-1.00, [2, 3, 8]], [-0.20, [5, 9, 22]], [-0.04, [60, 40, 40]], [0.00, [255, 214, 120]],
    [0.05, [255, 150, 40]], [0.16, [255, 88, 22]], [0.34, [40, 120, 255]], [0.70, [12, 44, 130]],
    [1.20, [4, 10, 30]], [2.00, [2, 4, 10]],
  ];
  // at: how far down the rim sits (0 top → 1 bottom); band: how tall the glow is, as a share of the height
  const horizon = (at, band) => (x, y, t, W, H) => {
    const bigR = W * 2.6;                                  // the planet's radius: a wide, gentle curve
    const cx = W * (0.5 + 0.03 * Math.sin(t * 0.11));      // the curve sways a touch side to side
    const cy = H * (at + 0.01 * Math.sin(t * 0.17)) + bigR;
    return (Math.hypot(x - cx, y - cy) - bigR) / (H * band);
  };

  // ── hero: the rim glows just above the GitHub dashboard; the headline sits in the sky ──
  const heroBg = document.querySelector('main .hero .hero-bg');
  fluid({
    host: heroBg,
    canvas: heroBg?.querySelector('.hero-fluid'),
    lo: -1, hi: 2,
    stops: HORIZON,
    // on a tall phone screen the horizon sits low, so the colour fills the whole screen
    value: ((wide, tall) => (x, y, t, W, H) => (H > W ? tall : wide)(x, y, t, W, H))(horizon(0.5, 0.34), horizon(0.97, 0.55)),
  });

  // ── footer: the rim sits low; the links sit in the dark sky above it ──
  const foot = document.querySelector('.ft');
  fluid({
    host: foot,
    canvas: foot?.querySelector('.ft-field'),
    lo: -1, hi: 2,
    stops: HORIZON,
    value: horizon(0.8, 0.42),
  });
})();

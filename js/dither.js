// Normal mode: a subtle, moving pixel texture over the white-to-blue fade at the top of the
// tools band. The smooth CSS gradient stays underneath; on top, a faint ordered-dither pattern
// (Bayer 8×8) is drawn in small pixels, and a slow wave drifts through its threshold so pixels
// quietly flip as it passes, like a screen breathing. It runs at a low frame rate for a
// pixel feel, only while the band is on screen, and stays still with reduced motion.
(() => {
  'use strict';
  const band = document.querySelector('.tools-band');
  if (!band) return;
  const PX = 3;            // one pixel, in CSS pixels
  const HEIGHT = 280;      // how tall the fade is
  const ALPHA = 0.26;      // how strongly the pixels show over the gradient (kept faint)
  const FPS = 12;          // a low frame rate keeps the pixel feel
  const BLUE = [134, 170, 242], WHITE = [255, 255, 255]; // a light, airy blue for the pixels
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the classic 8×8 Bayer threshold map, values 0..63
  const B = [
    0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
    12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
    15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
  ];

  const cv = document.createElement('canvas');
  cv.className = 'dither';
  cv.setAttribute('aria-hidden', 'true');
  band.prepend(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, img = null;

  function size() {
    const w = band.clientWidth;
    if (!w) return;
    const nW = Math.ceil(w / PX), nH = Math.ceil(HEIGHT / PX);
    if (nW === W && nH === H) return;
    W = cv.width = nW; H = cv.height = nH;
    img = ctx.createImageData(W, H);
  }

  function draw(time) {
    if (!img) return;
    const d = img.data, s = time / 1000;
    const a = Math.round(ALPHA * 255);
    for (let y = 0; y < H; y++) {
      const t = y / (H - 1), base = t * t * (3 - 2 * t);
      for (let x = 0; x < W; x++) {
        // a slow, gentle wave nudges the threshold so pixels near the edge flip as it passes
        const wave = 0.07 * Math.sin(x * 0.045 + s * 0.9) + 0.05 * Math.sin(x * 0.013 - y * 0.08 + s * 0.55);
        const on = (base + wave) * 64 > B[(y & 7) * 8 + (x & 7)] + 0.5;
        const c = on ? BLUE : WHITE, i = (y * W + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
        // fade the texture out at the very top and bottom so it has no edges
        d[i + 3] = Math.round(a * Math.sin(Math.PI * t));
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  size();
  draw(0);
  addEventListener('resize', () => { size(); draw(performance.now()); });
  if (calm) return;

  let raf = 0, last = 0, visible = false;
  const loop = now => {
    raf = visible ? requestAnimationFrame(loop) : 0;
    if (now - last < 1000 / FPS) return;
    last = now;
    draw(now);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }).observe(cv);
})();

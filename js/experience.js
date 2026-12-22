// Normal mode experience chart: the line draws itself as you scroll through the section,
// with a glowing light at its head. Each role's milestone rises in when the line reaches it.
// Once the line is complete the dots pulse and the light keeps travelling along the line.
// On narrow screens (a vertical list) each role simply rises in as it scrolls into view.
// Reduced motion: everything is shown at once, with no moving light.
(() => {
  'use strict';
  const chart = document.querySelector('.exp-chart');
  if (!chart) return;
  const line = chart.querySelector('.exp-line');
  const reveal = chart.querySelector('.exp-reveal');
  const comet = chart.querySelector('.exp-comet');
  const marks = [...chart.querySelectorAll('.exp-m')];

  const showAll = () => { marks.forEach(m => m.classList.add('on')); reveal?.setAttribute('width', '1000'); chart.classList.add('done'); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !line || !line.getTotalLength) { showAll(); return; }

  // points along the line in the SVG's own units (1000 wide, 100 tall), left to right
  const total = line.getTotalLength();
  const samples = Array.from({ length: 401 }, (_, i) => line.getPointAtLength((total * i) / 400));
  const yAt = x => {
    const j = samples.findIndex(p => p.x >= x);
    if (j <= 0) return samples[Math.max(0, j)].y;
    const a = samples[j - 1], b = samples[j];
    return a.y + ((b.y - a.y) * (x - a.x)) / Math.max(0.001, b.x - a.x);
  };
  const placeComet = (x, y) => {
    comet.style.transform = `translate(${(x / 1000) * chart.clientWidth}px, ${(y / 100) * chart.clientHeight}px)`;
  };
  const curveShown = () => getComputedStyle(chart.querySelector('.exp-svg')).display !== 'none';

  // narrow screens: a vertical list, each role rising in as it appears
  const listWatch = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting && !curveShown()) { e.target.classList.add('on'); listWatch.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  marks.forEach(m => listWatch.observe(m));

  // how far through the section you've scrolled: 0 as it enters, 1 once its bottom is well in view
  const target = () => {
    const r = chart.getBoundingClientRect(), vh = innerHeight;
    return Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.05 + r.height)));
  };

  let want = 0, drawn = 0, running = false, finishedAt = 0, last = 0;
  reveal.setAttribute('width', '0');
  function frame(now) {
    if (!running) return;
    if (!curveShown()) { running = false; return; }
    const dt = Math.min(100, now - (last || now));
    last = now;
    want = Math.max(want, target());   // the line never un-draws
    drawn += (want - drawn) * (1 - Math.exp(-dt / 220));   // eases towards the scroll position at the same speed on any screen
    if (want - drawn < 0.001) drawn = want;
    const x = drawn * 1000;
    reveal.setAttribute('width', x.toFixed(1));
    marks.forEach(m => { if (x >= +m.dataset.x - 4) m.classList.add('on'); });

    if (drawn < 1) {
      // the light rides the head of the line while it draws
      comet.classList.toggle('show', drawn > 0.005);
      placeComet(x, yAt(x));
    } else {
      // done: the dots pulse and the light runs the length of the line every few seconds
      if (!finishedAt) { finishedAt = now; chart.classList.add('done'); }
      const t = ((now - finishedAt) % 4600) / 3400;   // 3.4s travelling, 1.2s rest
      comet.classList.toggle('show', t > 0.02 && t < 0.98);
      if (t <= 1) placeComet(t * 1000, yAt(t * 1000));
    }
    requestAnimationFrame(frame);
  }
  const start = () => { if (!running && curveShown()) { running = true; last = 0; requestAnimationFrame(frame); } };
  // only animate while the chart is on screen
  new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); else running = false; }).observe(chart);
  addEventListener('resize', start);
})();

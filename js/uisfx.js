/* Interface sounds for Normal mode: a soft crackly rustle on hover and a quick
   mechanical switch click (one bright tick, two lower clacks) on click.
   Everything is synthesised with the Web Audio API (no audio files). These are separate
   from the background music: the Sound switch only mutes the music, never these. */
(() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const VOLUME = 0.35;
  const TARGETS = 'a, button, [role="button"], .proj, .play-media, .kw-stamp, .tool-row, .side-nav a';

  let ctx = null, master = null, noiseBuf = null;

  function setup() {
    if (ctx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = VOLUME;
    master.connect(ctx.destination);

    // white noise for the airy tick and swish
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function ready() {
    setup();
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function blip(freq, to, start, dur, peak, type = 'sine') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (to) o.frequency.exponentialRampToValueAtTime(to, start + dur);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(peak, start + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(master);
    o.start(start); o.stop(start + dur + 0.02);
  }

  function air(start, dur, peak, freq, q = 1.2) {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuf;
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(peak, start + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    n.connect(f); f.connect(g); g.connect(master);
    n.start(start, Math.random() * 0.3); n.stop(start + dur + 0.02);  // a random slice of noise, so no two grains match
  }

  // one tiny mechanical transient: a click of filtered noise with a short ring at freq
  function tick(start, freq, peak, ring = 0.012) {
    air(start, 0.008, peak, freq, 2.5);
    blip(freq, freq * 0.97, start, ring, peak * 0.5);
  }

  // hover: a soft, crackly rustle (bright grains of noise thinning out over ~150ms)
  let lastHover = 0;
  function hover() {
    const now = performance.now();
    if (now - lastHover < 70 || !ready()) return;
    lastHover = now;
    const t = ctx.currentTime, k = 1 + (Math.random() - 0.5) * 0.08;
    air(t, 0.05, 0.22, 3100 * k, 1.6);
    air(t + 0.02, 0.06, 0.16, 5000 * k, 1.2);
    [0.05, 0.075, 0.1, 0.13].forEach((d, i) => air(t + d + Math.random() * 0.01, 0.018, 0.1 - i * 0.02, 3300 + Math.random() * 1800, 2));
    air(t + 0.2, 0.012, 0.05, 3300, 3);
    air(t + 0.22, 0.012, 0.04, 3300, 3);
  }

  // click: a bright switch click, then two lower clacks
  function click() {
    if (!ready()) return;
    const t = ctx.currentTime;
    tick(t, 3150, 0.5);
    tick(t + 0.1, 1200, 0.35);
    tick(t + 0.13, 1150, 0.55);
  }

  let hovered = null;
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest && e.target.closest(TARGETS);
    if (el === hovered) return;
    hovered = el;
    if (el) hover();
  }, { passive: true });

  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const el = e.target.closest && e.target.closest(TARGETS);
    if (el) click();
  }, { passive: true });

  window.NormalUISfx = { hover, click };
})();

// Normal mode background sound: a soft, slowly shifting futuristic ambient pad, made here with
// the Web Audio API, so there is no audio file to download. It plays at 25% volume.
// Browsers only allow sound after the visitor interacts, so it fades in on the first click,
// tap or key press. The sidebar's sound switch (and the M key) turns it on or off, and the
// choice is remembered. It goes quiet while the tab is hidden.
(() => {
  'use strict';
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const VOLUME = 0.25;
  const CHORD_SECS = 14;
  const KEY = 'normal-ambient-muted';
  // airy chords (MIDI notes); each fades into the next
  const CHORDS = [
    [48, 55, 62, 64, 71],   // Cmaj9
    [45, 52, 59, 60, 67],   // Am9
    [41, 48, 55, 57, 64],   // Fmaj9
    [43, 50, 57, 59, 62],   // G6/9
  ];
  const SPARKLE = [72, 74, 76, 79, 81, 84, 86, 88]; // a high pentatonic for the little glints
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  let muted = localStorage.getItem(KEY) === '1';
  let ctx = null, master = null, wet = null, dry = null, echo = null;
  let timer = 0, glint = 0, step = 0;

  // a soft hall: a burst of noise that dies away over a few seconds
  function hall(c, secs = 5) {
    const len = c.sampleRate * secs, buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
    }
    const conv = c.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  function build() {
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // everything goes through a gentle low-pass, then splits into a dry and a reverberant path
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass'; tone.frequency.value = 2400; tone.Q.value = 0.3;
    dry = ctx.createGain(); dry.gain.value = 0.45;
    wet = ctx.createGain(); wet.gain.value = 0.9;
    const rev = hall(ctx);
    tone.connect(dry).connect(master);
    tone.connect(rev).connect(wet).connect(master);
    // a slow echo for the glints
    echo = ctx.createDelay(2);
    echo.delayTime.value = 0.42;
    const fb = ctx.createGain(); fb.gain.value = 0.38;
    echo.connect(fb).connect(echo);
    echo.connect(rev);
    build.input = tone;

    // a low drone that never stops, breathing slowly
    const drone = ctx.createOscillator(), dg = ctx.createGain(), breathe = ctx.createOscillator(), bd = ctx.createGain();
    drone.type = 'sine'; drone.frequency.value = hz(36);
    dg.gain.value = 0.16; breathe.frequency.value = 0.05; bd.gain.value = 0.06;
    breathe.connect(bd).connect(dg.gain);
    drone.connect(dg).connect(tone);
    drone.start(); breathe.start();

    // a whisper of filtered noise, like air in a big room
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const air = ctx.createBufferSource(), af = ctx.createBiquadFilter(), ag = ctx.createGain();
    air.buffer = nb; air.loop = true;
    af.type = 'bandpass'; af.frequency.value = 900; af.Q.value = 0.7; ag.gain.value = 0.012;
    air.connect(af).connect(ag).connect(rev);
    air.start();
  }

  // one chord: each note is two slightly detuned voices through a filter that slowly opens and closes
  function chord(notes, at) {
    const dur = CHORD_SECS + 8; // overlaps the next chord so the change is seamless
    notes.forEach((n, i) => {
      const g = ctx.createGain(), f = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      f.type = 'lowpass'; f.frequency.value = 700 + i * 120; f.Q.value = 2;
      lfo.frequency.value = 0.04 + Math.random() * 0.05; lg.gain.value = 420;
      lfo.connect(lg).connect(f.frequency);
      const peak = 0.05 / (1 + i * 0.25);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(peak, at + 5);
      g.gain.setValueAtTime(peak, at + dur - 7);
      g.gain.linearRampToValueAtTime(0, at + dur);
      [-7, 7].forEach(cents => {
        const o = ctx.createOscillator();
        o.type = i ? 'triangle' : 'sawtooth';
        o.frequency.value = hz(n);
        o.detune.value = cents + (Math.random() * 4 - 2);
        o.connect(f);
        o.start(at); o.stop(at + dur + 0.1);
      });
      f.connect(g).connect(build.input);
      lfo.start(at); lfo.stop(at + dur + 0.1);
    });
  }

  // a soft bell-like glint now and then, sent into the echo
  function sparkle() {
    if (!ctx || ctx.state !== 'running') return;
    const at = ctx.currentTime + 0.05, n = SPARKLE[(Math.random() * SPARKLE.length) | 0];
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = hz(n);
    o2.type = 'sine'; o2.frequency.value = hz(n) * 2.01;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.035, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 3);
    o.connect(g); o2.connect(g);
    g.connect(echo); g.connect(build.input);
    o.start(at); o2.start(at); o.stop(at + 3.1); o2.stop(at + 3.1);
  }

  function schedule() {
    chord(CHORDS[step++ % CHORDS.length], ctx.currentTime + 0.05);
  }

  function start() {
    if (muted) return;
    if (!ctx) build();
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(VOLUME, now + 4);
    if (!timer) {
      schedule();
      timer = setInterval(schedule, CHORD_SECS * 1000);
      glint = setInterval(() => { if (Math.random() < 0.55) sparkle(); }, 2600);
    }
  }

  function stop(thenSuspend = true) {
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 1.2);
    clearInterval(timer); clearInterval(glint); timer = glint = 0;
    if (thenSuspend) setTimeout(() => { if (!timer && ctx.state === 'running') ctx.suspend(); }, 1400);
  }

  // first interaction starts it (browsers block sound before that)
  const kick = () => { if (!muted) start(); };
  ['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, kick, { once: true, passive: true }));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (ctx && !muted) start();
  });

  // the sidebar's switch (js/dashboard.js) talks to this
  window.NormalSounds = {
    get muted() { return muted; },
    setMuted(v) {
      muted = !!v;
      localStorage.setItem(KEY, muted ? '1' : '0');
      if (muted) stop(); else start();
    },
  };
})();

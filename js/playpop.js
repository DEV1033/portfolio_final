// Normal mode playground: click a clip and it grows smoothly out of its spot into a pop-up,
// keeps playing from the same moment, and shrinks back into place when closed
// (Esc, the close button, or a click on the dark backdrop). Reduced motion: a plain fade.
(() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.2, .8, .2, 1)';
  let open = null;

  const fit = (w, h) => {
    // over the View all canvas the pop-up fills only the canvas area, so the sidebar stays in view
    const yard = document.querySelector('.yard'), L = yard ? yard.getBoundingClientRect().left : 0, AW = innerWidth - L;
    const maxW = Math.min(AW * 0.9, 1200), maxH = innerHeight * 0.78;
    const k = Math.min(maxW / w, maxH / h);
    const W = w * k, H = h * k;
    return { left: L + (AW - W) / 2, top: (innerHeight - H) / 2 - 24, width: W, height: H };
  };
  // the transform that makes the pop-up video sit exactly over the clip on the page
  const from = (src, dst) => `translate(${src.left - dst.left}px, ${src.top - dst.top}px) scale(${src.width / dst.width}, ${src.height / dst.height})`;

  function show(btn) {
    const fig = btn.closest('.play');
    const vid = btn.querySelector('video, img'), isImg = vid.tagName === 'IMG';  // a clip, or a still shot from the View all canvas
    const r = vid.getBoundingClientRect();
    const box = fit(vid.videoWidth || vid.naturalWidth || r.width, vid.videoHeight || vid.naturalHeight || r.height);

    const lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', fig.querySelector('figcaption b')?.textContent || 'Video');
    lb.innerHTML = `<div class="lb-back"></div>
      ${isImg ? '<img class="lb-vid" alt="">' : '<video class="lb-vid" muted loop playsinline autoplay></video>'}
      <div class="lb-cap">${fig.querySelector('figcaption').innerHTML}</div>
      <button class="lb-x" type="button" aria-label="Close">×</button>`;
    const big = lb.querySelector('.lb-vid');
    big.src = vid.currentSrc || vid.src;
    if (!isImg) big.poster = vid.poster;
    Object.assign(big.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' });
    const cap = lb.querySelector('.lb-cap');
    Object.assign(cap.style, { left: box.left + 'px', top: box.top + box.height + 14 + 'px', width: box.width + 'px' });
    if (!isImg) big.addEventListener('loadedmetadata', () => { try { big.currentTime = vid.currentTime; } catch {} big.play().catch(() => {}); }, { once: true });

    document.body.append(lb);
    document.documentElement.classList.add('lb-on');
    vid.style.visibility = 'hidden';

    const dur = calm ? 180 : 560;
    lb.querySelector('.lb-back').animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: 'ease', fill: 'both' });
    if (calm) big.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, fill: 'both' });
    else big.animate([{ transform: from(r, box) }, { transform: 'none' }], { duration: dur, easing: EASE, fill: 'both' });
    [cap, lb.querySelector('.lb-x')].forEach(el => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: calm ? 0 : dur * 0.55, easing: 'ease', fill: 'both' }));

    open = { lb, big, vid, btn, box, closing: false };
    lb.querySelector('.lb-back').addEventListener('click', hide);
    lb.querySelector('.lb-x').addEventListener('click', hide);
    lb.querySelector('.lb-x').focus({ preventScroll: true });
  }

  function hide() {
    if (!open || open.closing) return;
    open.closing = true;
    const { lb, big, vid, btn, box } = open;
    const r = vid.getBoundingClientRect();
    const dur = calm ? 160 : 460;
    lb.querySelectorAll('.lb-cap, .lb-x').forEach(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'both' }));
    lb.querySelector('.lb-back').animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, easing: 'ease', fill: 'both' });
    const a = calm ? big.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, fill: 'both' })
      : big.animate([{ transform: 'none' }, { transform: from(r, box) }], { duration: dur, easing: EASE, fill: 'both' });
    a.onfinish = () => {
      if (vid.tagName !== 'IMG') try { vid.currentTime = big.currentTime; } catch {}
      vid.style.visibility = '';
      lb.remove();
      document.documentElement.classList.remove('lb-on');
      btn.focus({ preventScroll: true });
      open = null;
    };
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('.play-media');
    if (btn && !open) { e.preventDefault(); show(btn); }
  });
  addEventListener('keydown', e => { if (open && e.key === 'Escape') { e.preventDefault(); hide(); } });
  // a resize while open: re-centre without animating
  addEventListener('resize', () => {
    if (!open || open.closing) return;
    const v = open.big, b = fit(v.videoWidth || v.naturalWidth || open.box.width, v.videoHeight || v.naturalHeight || open.box.height);
    open.box = b;
    Object.assign(v.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
    Object.assign(open.lb.querySelector('.lb-cap').style, { left: b.left + 'px', top: b.top + b.height + 14 + 'px', width: b.width + 'px' });
  });
})();

// Normal mode sidebar: lists the page's sections, highlights the one you're reading,
// shows reading progress, and holds the sound switch and the collapse button.
// On phones it is a slide-in menu. Keys: J / K next / previous section, M sound, [ collapse.
(() => {
  'use strict';
  const root = document.body;
  const side = document.getElementById('side');
  const nav = side?.querySelector('.side-nav');
  if (!nav) return;

  // line icons for the sections, matched on the section's label
  const ICONS = {
    about: '<path d="M10 5.5C8.5 4.3 6 3.8 3 4v11.5c3-.2 5.5.3 7 1.5 1.5-1.2 4-1.7 7-1.5V4c-3-.2-5.5.3-7 1.5zM10 5.5V17"/>',
    intro: '<circle cx="10" cy="7" r="3.2"/><path d="M3.8 17c.8-3.2 3.2-5 6.2-5s5.4 1.8 6.2 5"/>',
    github: '<path d="M7 6 3 10l4 4M13 6l4 4-4 4"/>',
    experience: '<rect x="3" y="6" width="14" height="10.5" rx="2"/><path d="M7.5 6V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V6M3 11h14"/>',
    work: '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/>',
    motion: '<circle cx="10" cy="10" r="7"/><path d="m8.3 7.2 4.3 2.8-4.3 2.8z"/>',
    words: '<path d="M4 5h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
    running: '<path d="M2.5 10.5h3.5l2-4.5 3.5 9 2-4.5h4"/>',
    tools: '<path d="M12.5 3.5a3.5 3.5 0 0 0-3.3 4.7l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a3.5 3.5 0 0 0 4.7-3.3l-2.1 2.1-2-.5-.5-2z"/>',
    hello: '<rect x="2.5" y="4.5" width="15" height="11" rx="2"/><path d="m3 5.5 7 5.5 7-5.5"/>',
    polaroid: '<path d="M6.5 5.5 8 3.5h4l1.5 2h2a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15V7a1.5 1.5 0 0 1 1.5-1.5z"/><circle cx="10" cy="10.5" r="3"/>',
  };
  const iconFor = name => {
    const key = Object.keys(ICONS).find(k => name.toLowerCase().includes(k)) || 'intro';
    return `<svg viewBox="0 0 20 20" aria-hidden="true">${ICONS[key]}</svg>`;
  };
  // "TOOLS I USE" → "Tools I use", keeping names that have their own capitals
  const title = s => s.toLowerCase().replace(/^\S/, c => c.toUpperCase())
    .replace(/\bi\b/g, 'I').replace(/\bgithub\b/gi, 'GitHub').replace(/\bpolaroid\b/gi, 'Polaroid');
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // the sections, in page order: the hero, every main section, then the Polaroid
  const targets = [...document.querySelectorAll('main .hero, main section, #polaroid, footer.ft')].map(el => {
    const name = el.matches('.hero') ? 'Intro' : title(el.querySelector('.label')?.textContent.trim() || 'Section');
    if (!el.id) el.id = el.matches('.hero') ? 'intro' : slug(name);
    return { el, name };
  });

  nav.innerHTML = '<span class="pill" aria-hidden="true"></span>' + targets.map((t, i) =>
    `<a href="#${t.el.id}" title="${t.name}">${iconFor(t.name)}<span class="t">${t.name}</span><span class="n">${String(i + 1).padStart(2, '0')}</span></a>`).join('');
  const links = [...nav.querySelectorAll('a')];
  const pill = nav.querySelector('.pill');

  // ── where you are ──────────────────────────────────────────────────
  let current = -1;
  function setActive(i) {
    if (i === current) return;
    current = i;
    links.forEach((a, j) => {
      a.classList.toggle('on', j === i);
      if (j === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    placePill();
  }
  function placePill() {
    const a = links[current];
    if (!a) return;
    pill.style.setProperty('--y', `${a.offsetTop}px`);
    pill.style.setProperty('--h', `${a.offsetHeight}px`);
  }

  const pct = document.getElementById('read-pct');
  const bar = document.getElementById('read-bar');
  let queued = false;
  function update() {
    queued = false;
    const line = innerHeight * 0.35;   // a section counts as "current" once its top passes this line
    let i = 0;
    targets.forEach((t, j) => { if (t.el.getBoundingClientRect().top <= line) i = j; });
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY >= max - 4) i = targets.length - 1;   // at the very bottom, the last one
    setActive(i);
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    if (pct) pct.textContent = `${Math.round(p * 100)}%`;
    if (bar) bar.style.transform = `scaleX(${p})`;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { placePill(); queue(); });
  // sections grow as images, GitHub data and videos arrive
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(document.querySelector('main'));
  update();

  // ── going places ───────────────────────────────────────────────────
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(i) {
    const t = targets[Math.max(0, Math.min(targets.length - 1, i))];
    t.el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    t.el.setAttribute('tabindex', '-1');
    t.el.focus({ preventScroll: true });
  }
  links.forEach((a, i) => a.addEventListener('click', e => {
    e.preventDefault();
    go(i);
    history.replaceState(null, '', `#${targets[i].el.id}`);
    closeMenu();
  }));
  side.querySelector('[data-top]').addEventListener('click', e => { e.preventDefault(); go(0); closeMenu(); });
  // opened with a #section link: jump there once the page is built
  const fromHash = targets.findIndex(t => `#${t.el.id}` === location.hash);
  if (fromHash > 0) requestAnimationFrame(() => targets[fromHash].el.scrollIntoView({ block: 'start' }));

  // ── collapse (desktop) ─────────────────────────────────────────────
  const collapseBtn = side.querySelector('.side-collapse');
  const setMini = on => {
    root.classList.toggle('side-mini', on);
    collapseBtn.setAttribute('aria-label', on ? 'Expand sidebar' : 'Collapse sidebar');
    collapseBtn.title = `${on ? 'Expand' : 'Collapse'} sidebar  [`;
    try { localStorage.setItem('normal-side', on ? 'mini' : 'full'); } catch {}
    setTimeout(placePill, 320);   // after the width transition
  };
  try { if (localStorage.getItem('normal-side') === 'mini') setMini(true); } catch {}
  collapseBtn.addEventListener('click', () => setMini(!root.classList.contains('side-mini')));

  // ── menu (phones) ──────────────────────────────────────────────────
  const menuBtn = document.querySelector('.menu-btn');
  const scrim = document.querySelector('.scrim');
  const isMenu = () => matchMedia('(max-width: 999px)').matches;
  function openMenu() {
    scrim.hidden = false;
    requestAnimationFrame(() => root.classList.add('nav-open'));
    menuBtn.setAttribute('aria-expanded', 'true');
    (links[current] || links[0]).focus({ preventScroll: true });
    placePill();
  }
  function closeMenu() {
    if (!root.classList.contains('nav-open')) return;
    root.classList.remove('nav-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { scrim.hidden = true; }, 300);
  }
  menuBtn?.addEventListener('click', () => (root.classList.contains('nav-open') ? closeMenu() : openMenu()));
  scrim.addEventListener('click', closeMenu);

  // ── sound switch ───────────────────────────────────────────────────
  const soundBtn = document.getElementById('sound-btn');
  const showSound = () => {
    const on = !(window.NormalSounds?.muted);
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.querySelector('em').textContent = on ? 'on' : 'off';
  };
  const toggleSound = () => { window.NormalSounds?.setMuted(!window.NormalSounds.muted); showSound(); };
  if (!window.NormalSounds) soundBtn.hidden = true; else showSound();
  soundBtn.addEventListener('click', toggleSound);

  // ── keyboard ───────────────────────────────────────────────────────
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (!document.getElementById('panel')?.hidden) return;   // a project pop-up is open
    const k = e.key.toLowerCase();
    if (k === 'j') go(current + 1);
    else if (k === 'k') go(current - 1);
    else if (k === 'm' && !soundBtn.hidden) toggleSound();
    else if (k === '[' && !isMenu()) setMini(!root.classList.contains('side-mini'));
    else return;
    e.preventDefault();
  });
})();

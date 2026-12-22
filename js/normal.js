// Normal mode: builds the calm portfolio page from js/content.js (the same
// content the pixel room uses), so text only ever lives in one place.
(() => {
  'use strict';
  const C = window.CONTENT, N = C.normal;
  const main = document.getElementById('main');

  const esc = window.PanelUI.esc; // shared with the game (js/panels.js)
  const sec = (key, type) => (C[key]?.sections || []).find(s => s.type === type);
  const secs = (key, type) => (C[key]?.sections || []).filter(s => s.type === type);
  // Normal mode loads lighter copies of the media (assets/media/normal/); the game keeps the originals.
  const LIGHT = 'assets/media/normal/';
  const favicon = domain => `${LIGHT}logos/${domain}.png`; // logos are stored locally (no third-party requests)
  const LIGHT_VIDEOS = ['trustyy', 'goodex', 'motion-1', 'motion-2', 'motion-3', 'motion-4', 'motion-5'];
  const vidName = src => (src.match(/([^/]+)\.mp4$/) || [])[1];
  const lite = src => (LIGHT_VIDEOS.includes(vidName(src)) ? `${LIGHT}${vidName(src)}.mp4` : src);
  const posterFor = (src, given) => given || (LIGHT_VIDEOS.includes(vidName(src)) && vidName(src) !== 'goodex' ? `${LIGHT}${vidName(src)}-poster.webp` : '');
  // swap a panel's videos for the light copies before it is shown in the pop-up
  const liteSection = s => s.type === 'video' ? { ...s, src: lite(s.src), poster: posterFor(s.src, s.poster) }
    : s.type === 'gallery' ? { ...s, items: s.items.map(i => (/\.mp4$/.test(i.src) ? { ...i, src: lite(i.src) } : i)) } : s;
  const initials = name => name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const BADGE_COLORS = ['#e8590c', '#1c7ed6', '#2f9e44', '#ae3ec9', '#f08c00', '#0c8599', '#d6336c'];
  const colorFor = name => BADGE_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % BADGE_COLORS.length];
  const logo = (name, domain) => domain
    ? `<img class="logo" src="${favicon(domain)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'badge',textContent:'${esc(initials(name))}'}))">`
    : `<span class="badge" style="background:${colorFor(name)}">${esc(initials(name))}</span>`;
  const section = (label, body, id) => `<section class="reveal"${id ? ` id="${id}"` : ''}><h2 class="label">${esc(label)}</h2>${body}</section>`;

  // ── hero ────────────────────────────────────────────────────────────────
  function hero() {
    const intro = N.intro.map(p => `<p>${esc(p)}</p>`).join('');
    const resume = sec('experience', 'links')?.items?.[0];
    return `<div class="hero reveal">
      <div class="hero-panel">
        <div class="hero-text">
          <img class="avatar" src="${esc(N.photo)}" alt="Dev Chaudhary" width="64" height="64" fetchpriority="high" decoding="async">
          <h1>${N.headline.map(l => `<span>${esc(l)}</span>`).join('')}</h1>
          <p class="hero-role">${esc(N.role || '')}</p>
          <div class="intro">${intro}</div>
          <div class="ctas">
            <a class="pixel-btn hot" href="${esc(N.message.href)}" target="_blank" rel="noopener">✉ ${esc(N.message.label)}</a>
            ${resume ? `<a class="pixel-btn" href="${esc(resume.href)}" target="_blank" rel="noopener">▤ Resume</a>` : ''}
          </div>
          ${(N.radar || []).length ? `<p class="sr-only">${N.radar.map(esc).join(' · ')}</p>` : ''}
        </div>
        <div class="radar" aria-hidden="true">
          <div class="radar-disc"><div class="radar-sweep"></div></div>
          <div class="radar-blips"></div>
        </div>
      </div>
    </div>`;
  }

  // ── GitHub: live contribution calendar (data from js/github.js, shared with the game) ──
  function github() {
    const user = C.github.username;
    const link = (sec('github', 'links')?.items || [])[0];
    return section('GITHUB', `<p class="lede">${esc(C.github.subtitle || 'Open source & side projects')}. Live from my GitHub.</p>
      <div class="gh" id="gh" aria-live="polite"><p class="gh-note">Loading contributions…</p></div>
      ${link ? `<a class="pixel-btn more-btn" href="${esc(link.href)}" target="_blank" rel="noopener">⌥ ${esc(link.label)} · @${esc(user)}</a>` : ''}`, 'github');
  }
  function fillGitHub(gh) {
    const box = document.getElementById('gh');
    if (!box) return;
    if (gh.status !== 'ok') { box.innerHTML = '<p class="gh-note">Couldn’t reach GitHub right now. The button below opens my profile.</p>'; return; }
    const stats = [
      ['📁', gh.repos ?? '—', 'public repos'],
      ['🟩', gh.total, 'contributions (1y)'],
      gh.streak ? ['🔥', gh.streak, 'day streak'] : ['📅', gh.activeDays, 'active days'],
      ['⭐', gh.best ? gh.best.count : '—', 'on my best day'],
    ].map(([i, v, l]) => `<div class="stat"><b><i>${i}</i>${esc(v)}</b><small>${esc(l)}</small></div>`).join('');
    const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    const first = new Date(gh.days[0].date + 'T00:00:00Z').getUTCDay();
    // month labels: a label over the first week column of each month
    let months = '', lastMonth = -1;
    gh.days.forEach((d, i) => {
      const dt = new Date(d.date + 'T00:00:00Z'), col = Math.floor((i + first) / 7);
      if (dt.getUTCDate() <= 7 && dt.getUTCDay() === 0 && dt.getUTCMonth() !== lastMonth) {
        lastMonth = dt.getUTCMonth();
        months += `<span style="grid-column:${col + 1}">${dt.toLocaleDateString(undefined, { month: 'short', timeZone: 'UTC' })}</span>`;
      }
    });
    const cells = '<i class="pad"></i>'.repeat(first) + gh.days.map(d =>
      `<i class="l${d.level}" title="${esc(`${d.count} contribution${d.count === 1 ? '' : 's'} on ${fmt(d.date)}`)}"></i>`).join('');
    box.innerHTML = `<div class="stats four">${stats}</div>
      <div class="gh-cal" tabindex="0" aria-label="${esc(`${gh.total} contributions in the last year`)}">
        <div class="gh-months">${months}</div>
        <div class="gh-grid">${cells}</div>
      </div>
      <div class="gh-legend">Less <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> More</div>`;
    const cal = box.querySelector('.gh-cal');
    cal.scrollLeft = cal.scrollWidth; // narrow screens: start at the most recent weeks
  }

  // ── experience: "Role · Company" + "Mon YYYY — …" → logo | company | role | year ──
  // experience: a rising curve, oldest role on the left, each a milestone on the line
  function experience() {
    const items = (sec('experience', 'timeline')?.items || []).slice().reverse();
    const resume = sec('experience', 'links')?.items?.[0];
    const more = resume ? `<a class="pixel-btn more-btn" href="${esc(resume.href)}" target="_blank" rel="noopener">▤ Full resume (PDF)</a>` : '';
    if (!items.length) return section('EXPERIENCE', more);
    // where each milestone sits: x across (%), y down (share of the chart's height)
    const n = items.length;
    // (a little uneven, so the climb doesn't look ruled)
    const pts = items.map((_, i) => ({ x: 14 + (72 * i) / Math.max(1, n - 1), y: 0.86 - (0.5 * i) / Math.max(1, n - 1) + [0, 0.025, -0.02, 0.015][i % 4] }));
    // a smooth line through the milestones (Catmull-Rom turned into curves), in a 1000 × 100 box
    // between milestones the line levels off, then climbs, then levels off again, so it waves
    const step = (a, b) => [{ x: a.x + (b.x - a.x) * 0.35, y: a.y + (b.y - a.y) * 0.12 }, { x: a.x + (b.x - a.x) * 0.68, y: a.y + (b.y - a.y) * 0.86 }];
    const last = pts[n - 1];
    const route = [{ x: 0, y: 0.97 }, ...step({ x: 0, y: 0.97 }, pts[0]), pts[0]];
    for (let i = 1; i < n; i++) route.push(...step(pts[i - 1], pts[i]), pts[i]);
    // past the last role: a small dip, then a gentle rise off the edge
    route.push({ x: last.x + (100 - last.x) * 0.45, y: last.y + 0.03 }, { x: 100, y: Math.max(0.1, last.y - 0.07) });
    const all = route.map(p => [p.x * 10, p.y * 100]);
    const curve = off => all.map((p, i) => {
      const q = p.map((v, k) => (k ? v + off : v));
      if (!i) return `M${q[0]},${q[1]}`;
      const p0 = all[Math.max(0, i - 2)], p1 = all[i - 1], p2 = p, p3 = all[Math.min(all.length - 1, i + 1)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6 + off];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6 + off];
      return `C${c1.map(v => v.toFixed(1))} ${c2.map(v => v.toFixed(1))} ${q[0]},${q[1].toFixed(1)}`;
    }).join(' ');
    const line = curve(0);
    const milestones = items.map((it, i) => {
      const [role, company = role] = it.what.split(' · ');
      const start = it.when.split('—')[0].trim();
      return `<li class="exp-m" style="--x:${pts[i].x}%; --y:${pts[i].y}; --i:${i}" data-x="${pts[i].x * 10}">
        <span class="exp-co">${logo(company, N.companies[company])}${esc(company)}</span>
        <span class="exp-role">${esc(role)}</span>
        <span class="exp-when">${esc(it.when)}</span>
        <i class="exp-stem" aria-hidden="true"></i><i class="exp-dot" aria-hidden="true"></i>
        <b class="exp-year">${esc(start)}</b>
      </li>`;
    }).join('');
    return section('EXPERIENCE', `<div class="exp-chart">
      <h3 class="exp-title">Where I've worked so far</h3>
      <svg class="exp-svg" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="exp-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(34,150,92)" stop-opacity=".14"/><stop offset="1" stop-color="rgb(34,150,92)" stop-opacity="0"/></linearGradient>
          <!-- js/experience.js widens this as the line draws, so the fill follows the line -->
          <clipPath id="exp-clip"><rect class="exp-reveal" x="0" y="-10" width="1000" height="120"/></clipPath>
        </defs>
        <g clip-path="url(#exp-clip)">
          <path class="exp-area" d="${line} L1000,100 L0,100 Z"/>
          <path class="exp-echo" d="${curve(6)}"/>
          <path class="exp-echo dashed" d="${curve(12)}"/>
          <path class="exp-line" d="${line}"/>
        </g>
      </svg>
      <span class="exp-comet" aria-hidden="true"></span>
      <ol class="exp-list">${milestones}</ol>
    </div>${more}`);
  }

  // ── recent work: big media cards; each opens the game's pixel pop-up with the full case study ──
  const openBtn = (key, label) => `<button class="pixel-btn" data-open="${esc(key)}">▶ ${esc(label)}</button>`;
  const meta = (key, label) => `<div class="card-meta"><span>${esc(C[key].subtitle || '')}</span>${openBtn(key, label)}</div>`;
  function work() {
    const cards = N.work.map(w => {
      if (w.panel) {
        // a project card: media on top, then meta, name, summary, numbers or key points, and tags
        const c = C[w.panel];
        const v = sec(w.panel, 'video');
        const stats = sec(w.panel, 'stats')?.items || [];
        // when there are numbers, skip the opening sentence that already states them
        const body = sec(w.panel, 'text')?.body || '';
        const text = stats.length ? body.replace(/^[^.]*\.\s+/, '') : body;
        const points = (sec(w.panel, 'list')?.items || []).slice(0, 3).map(p => p.split(/[:.]/)[0]);
        const tags = sec(w.panel, 'tags')?.items || [];
        return `<article class="proj" data-open="${esc(w.panel)}" role="button" tabindex="0" aria-label="Open the ${esc(c.title)} case study">
          <div class="proj-media" style="background:${w.tint}">
            <video src="${esc(lite(v.src))}" poster="${esc(posterFor(v.src, v.poster))}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(w.caption)}"></video>
          </div>
          <div class="proj-body">
            <p class="proj-meta">${esc(c.subtitle || '')}</p>
            <h3>${esc(c.title)}</h3>
            <p class="proj-desc">${esc(text)}</p>
            ${stats.length ? `<div class="proj-stats">${stats.map(s => `<div><b>${esc(s.value)}</b><small>${esc(s.label)}</small></div>`).join('')}</div>`
              : points.length ? `<ul class="proj-points">${points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
            ${tags.length ? `<div class="proj-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
          </div>
        </article>`;
      }
      const g = secs(w.screens, 'gallery').find(x => x.tall) || secs(w.screens, 'gallery')[0];
      return `<article>
        <div class="card screens" style="background:${w.tint}">
          <div class="strip" tabindex="0" aria-label="${esc(w.caption)} (scroll sideways)">
            ${g.items.map(i => `<img src="${esc(i.src)}" alt="${esc(i.alt || '')}" loading="lazy">`).join('')}
          </div>
        </div>
        <p class="caption">${esc(w.caption)}</p>
        ${meta(w.screens, 'All designs')}
      </article>`;
    }).join('');
    return section('RECENT WORK', `<div class="work">${cards}</div>`, 'work');
  }

  // ── motion experiments ──
  function motion() {
    const g = secs('reading', 'gallery').find(x => x.items.some(i => /\.mp4$/.test(i.src)));
    if (!g) return '';
    return section('MOTION EXPERIMENTS', `<p class="lede">Small interactions and motion studies, mostly made for fun.</p>
      <div class="motion">${g.items.map(i => `<video src="${esc(lite(i.src))}" poster="${esc(posterFor(i.src))}" muted loop playsinline preload="none" data-autoplay></video>`).join('')}</div>`);
  }

  // ── kind words ──
  function kindWords() {
    const q = sec('ideas', 'quotes');
    if (!q) return '';
    const n = q.items.length, tilt = [-2.4, 1.8, -1.3, 2.2];
    // binder clip: two wire handles pinch the line, black jaw bites the paper
    const clip = `<svg class="hang-clip" viewBox="0 0 46 46" aria-hidden="true">
      <path class="h2" d="M15 24V9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v15"/>
      <path class="h1" d="M11 24V7a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v17"/>
      <path class="jaw" d="M7 22h32l3 21H4z"/><path class="shine" d="M10 26h26"/></svg>`;
    const cards = q.items.map((it, i) => `<div class="hang-item" role="listitem" style="--t:${((i + .5) / n).toFixed(3)};--i:${i}" data-tilt="${tilt[i % 4]}">
      <div class="hang-swing" style="transform:rotate(${tilt[i % 4]}deg)">${clip}
        <figure class="quote">
          <div class="quote-body">${it.text.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</div>
          <button class="quote-more" type="button" hidden>Read more</button>
          <figcaption><span class="initials" style="background:${colorFor(it.name)}">${esc(initials(it.name))}</span>
            <span><b>${esc(it.name)}</b><small>${esc(it.org)}</small></span></figcaption>
        </figure>
      </div></div>`).join('');
    return section('KIND WORDS', `<p class="lede">Notes from people I've worked with. Give them a nudge.</p>
      <div class="hang"><div class="hang-track" role="list" style="--n:${n}">
        <svg class="hang-wire" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q500 34 1000 6"/></svg>
        ${cards}</div></div>`);
  }

  // ── running (health-style stats row + photos) ──
  function running() {
    const st = sec('running', 'stats')?.items || [];
    const icons = ['🏃', '⏱️', '🏅', '👟'];
    const items = st.map((s, i) => `<div class="stat"><b><i>${icons[i] || '•'}</i>${esc(s.value)}</b><small>${esc(s.label)}</small></div>`).join('');
    const g = sec('running', 'gallery');
    const photos = g ? `<div class="photos">${g.items.map(i => `<figure><img src="${esc(i.src)}" alt="${esc(i.alt || '')}" loading="lazy">${i.caption ? `<figcaption>${esc(i.caption)}</figcaption>` : ''}</figure>`).join('')}</div>` : '';
    return section('RUNNING', `<p class="lede">Running is where I clear my head. My longest run so far is 15 km, and 21 km is coming soon.</p>
      <div class="stats three">${items}</div>${photos}`);
  }

  // ── tools (like a brands wall) ──
  function tools() {
    const tiles = Object.entries(N.tools).map(([name, domain]) =>
      `<div class="tool"><img src="${favicon(domain)}" alt="" loading="lazy">${esc(name)}</div>`).join('');
    const practice = (C.skills.sections.find(s => s.title === 'Practice') || {}).items || [];
    return section('TOOLS I USE', `<div class="tools">${tiles}</div>
      ${practice.length ? `<p class="practice">Day to day: ${practice.map(esc).join(' · ')}.</p>` : ''}`);
  }

  // ── contact ──
  function contact() {
    const links = sec('contact', 'links')?.items || [];
    const domains = { LinkedIn: 'linkedin.com', Instagram: 'instagram.com', Dribbble: 'dribbble.com', GitHub: 'github.com' };
    const rows = links.map(l => `<a class="row" href="${esc(l.href)}" target="_blank" rel="noopener">
      <span class="who">${logo(l.label, domains[l.label])}<b>${esc(l.label)}</b></span>
      <span class="what">${esc(l.note || '')}</span>
      <span class="when">↗</span>
    </a>`).join('');
    const body = sec('contact', 'text')?.body || '';
    return section('SAY HELLO', `<p class="lede">${esc(body)}</p><div class="rows">${rows}</div>`, 'contact');
  }

  main.innerHTML = [hero(), github(), experience(), work(), motion(), kindWords(), running(), tools(), contact()].filter(Boolean).join('<div class="sep" aria-hidden="true"></div>');

  window.GitHubData.load(window.GitHubData.create(C.github.username)).then(fillGitHub);

  // ── pixel pop-up (js/panels.js builds it, css/pixel-ui.css styles it) ──────
  const panel = document.getElementById('panel');
  const panelBody = document.getElementById('panel-body');
  let opener = null;
  function openPanel(key) {
    const c = C[key];
    if (!c) return;
    opener = document.activeElement;
    panelBody.innerHTML = window.PanelUI.renderPanel({ ...c, sections: c.sections.map(liteSection) });
    panel.querySelector('.sheet').setAttribute('aria-label', c.title);
    panel.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => panel.classList.add('open'));
    panel.querySelector('.close').focus({ preventScroll: true });
  }
  function closePanel() {
    if (panel.hidden) return;
    panel.classList.remove('open');
    panelBody.querySelectorAll('video').forEach(v => v.pause());
    document.body.style.overflow = '';
    setTimeout(() => { if (!panel.classList.contains('open')) { panel.hidden = true; panelBody.innerHTML = ''; } }, 180);
    opener?.focus?.({ preventScroll: true });
  }
  panel.addEventListener('click', e => { if (e.target === panel || e.target.closest('.close')) closePanel(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') closePanel();
    const card = e.target.closest?.('[data-open][role="button"]');
    if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPanel(card.dataset.open); }
  });
  main.addEventListener('click', e => {
    const t = e.target.closest('[data-open]');
    if (t) openPanel(t.dataset.open);
  });
  const deep = new URLSearchParams(location.search).get('panel'); // e.g. normal.html?panel=trustyy
  if (deep) openPanel(deep);
  const y = +new URLSearchParams(location.search).get('y'); // test flag: start scrolled to y px
  if (y) setTimeout(() => { scrollTo(0, y); document.querySelectorAll('.reveal').forEach(el => el.classList.add('in')); }, 50);

  // glass header: add depth once content scrolls under it
  const top = document.querySelector('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── behaviour: reveal on scroll, play videos only while visible ──────────
  const reveal = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const player = new IntersectionObserver(entries => entries.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !reduceMotion) { v.preload = 'auto'; v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: 0.35 });
  document.querySelectorAll('video[data-autoplay]').forEach(v => {
    player.observe(v);
    if (reduceMotion) v.controls = true;
  });
})();

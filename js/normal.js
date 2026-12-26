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
    const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<u>$1</u>');
    return `<div class="hero">
      <div class="hero-bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i><i class="b5"></i><i class="bp"></i><span class="hero-clouds">${'<b></b>'.repeat(8)}</span></div>
      <div class="hero-bar">
        <span class="hero-time" data-tz="${esc(N.tz || '')}"></span>
        <span class="hero-right">${esc(N.place || '')}<button class="hero-sound" type="button" aria-label="Background sound on or off" aria-pressed="true"><i></i><i></i><i></i><i></i><i></i></button></span>
      </div>
      <div class="hero-main">
        <h1>${esc(N.heroTitle)}</h1>
        <p class="hero-sub">${rich(N.heroSub)}</p>
        <a class="hero-cta" href="#work"><span class="txt">explore work</span></a>
      </div>
      <div class="hero-dash" id="gh-dash" data-user="${esc(C.github.username)}" aria-label="My GitHub activity"></div>
    </div>`;
  }

  // ── GitHub: live contribution calendar (data from js/github.js, shared with the game) ──
  // ── experience: "Role · Company" + "Mon YYYY — …" → logo | company | role | year ──
  // experience: a rising curve, oldest role on the left, each a milestone on the line
  function experience() {
    // oldest first, so the card reads left to right like a collection
    const items = (sec('experience', 'timeline')?.items || []).slice().reverse();
    const resume = sec('experience', 'links')?.items?.[0];
    const more = resume ? `<a class="exp-cta" href="${esc(resume.href)}" target="_blank" rel="noopener">Full resume (PDF) <span aria-hidden="true">↗</span></a>` : '';
    if (!items.length) return section('EXPERIENCE', more);
    const tones = { GeeksforGeeks: '#2f8d46', Stealth: '#e07b1a', 'Goodspace AI': '#2f5bea', 'Easycomm Innovations': '#1d3580' };
    const stamps = items.map((it, i) => {
      const [role, company = role] = it.what.split(' · ');
      const start = it.when.split('—')[0].trim();
      const now = /now/i.test(it.when);
      const [mon, yr] = start.split(' ');
      const id = `pm${i}`;
      // the postmark: a ring with the company round the top, the start date in the middle, and wavy cancel lines
      const postmark = `<svg class="stamp-pm" viewBox="0 0 200 120" aria-hidden="true">
          <defs><path id="${id}" d="M28,60 a32,32 0 1,1 64,0"/></defs>
          <circle cx="60" cy="60" r="44"/><circle cx="60" cy="60" r="37"/>
          <text class="pm-arc"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(company.split(' ')[0].toUpperCase())}</textPath></text>
          <text class="pm-mon" x="60" y="64" text-anchor="middle">${esc((mon || '').toUpperCase())}</text>
          <text class="pm-yr" x="60" y="82" text-anchor="middle">${esc(yr || '')}</text>
          <path d="M108,42 q11,-7 22,0 t22,0 t22,0 t22,0 M108,60 q11,-7 22,0 t22,0 t22,0 t22,0 M108,78 q11,-7 22,0 t22,0 t22,0 t22,0"/>
        </svg>`;
      return `<li class="stamp${now ? ' now' : ''}" style="--tone:${tones[company] || colorFor(company)}; --i:${i}">
        <div class="stamp-paper">
          <div class="stamp-art">
            <span class="stamp-val">${String(i + 1).padStart(2, '0')}</span>
            <span class="stamp-country">INDIA</span>
            <span class="stamp-logo">${logo(company, N.companies[company])}</span>
            ${now ? '<span class="stamp-now">now</span>' : ''}
          </div>
          <div class="stamp-text">
            <b class="stamp-co">${esc(company)}</b>
            <span class="stamp-role">${esc(role)}</span>
            <span class="stamp-when">${esc(it.when)}</span>
          </div>
        </div>
        ${postmark}
      </li>`;
    }).join('');
    return section('EXPERIENCE', `<div class="stamps">
      <h3 class="exp-title">Where I've worked so far</h3>
      <ol class="stamp-list">${stamps}</ol>
    </div>${more}`);
  }

  // ── recent work: big media cards; each opens the game's pixel pop-up with the full case study ──
  const openBtn = (key, label) => `<button class="pixel-btn" data-open="${esc(key)}">▶ ${esc(label)}</button>`;
  const meta = (key, label) => `<div class="card-meta"><span>${esc(C[key].subtitle || '')}</span>${openBtn(key, label)}</div>`;
  function work() {
    const cards = N.work.map(w => {
      if (w.panel) {
        // a project card: the video, then the title and a one-line summary, with a few pills on the right
        const c = C[w.panel];
        const v = sec(w.panel, 'video');
        return `<article class="proj" data-open="${esc(w.panel)}" role="button" tabindex="0" aria-label="Open the ${esc(c.title)} case study">
          <div class="proj-media"><div class="proj-shot" style="background:${w.tint}">
            <video src="${esc(lite(v.src))}" poster="${esc(posterFor(v.src, v.poster))}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(w.caption)}"></video>
          </div></div>
          <div class="proj-body">
            <div class="proj-text">
              <h3>${esc(w.title || w.caption)}</h3>
              <p class="proj-desc">${esc(w.desc || c.subtitle || '')}</p>
            </div>
            ${(w.pills || []).length ? `<div class="proj-pills">${w.pills.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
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
    return `<section class="reveal" id="work"><h2 class="label">SELECTED WORKS</h2><p class="sec-lead">Products I've designed, from first sketch to shipped.</p><div class="work">${cards}</div></section>`;
  }

  // ── motion experiments ──
  function motion() {
    const clips = N.playground || [];
    if (!clips.length) return '';
    const items = clips.map(c => `<figure class="play">
        <button class="play-media" type="button" aria-label="Open ${esc(c.name)} larger"><video src="${esc(lite(c.src))}" poster="${esc(c.poster || posterFor(c.src))}" muted loop playsinline preload="none" data-autoplay></video></button>
        <figcaption><b>${esc(c.name)}</b><span class="play-desc">${esc(c.desc || '')}</span>${c.href
          ? `<a class="play-end" href="${esc(c.href)}" target="_blank" rel="noopener">Visit</a>`
          : `<span class="play-end">${esc(c.year || '')}</span>`}</figcaption>
      </figure>`).join('');
    return `<section class="reveal" id="playground"><h2 class="label">PLAYGROUND</h2><p class="sec-lead">Small interactions and motion studies, mostly made for fun.</p>
      <div class="motion">${items}</div></section>`;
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

  // sections follow one another with plain white space between them
  main.innerHTML = hero() + [/* experience() is hidden for now */ work(), motion(), kindWords(), /* running() is hidden for now */ tools(), contact()].filter(Boolean).join('');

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

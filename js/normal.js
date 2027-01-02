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
      <div class="hero-bg" aria-hidden="true"><canvas class="hero-fluid"></canvas><span class="hero-clouds">${'<b></b>'.repeat(8)}</span></div>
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
  // ── about: a big intro card (notched like a ticket) beside a 2×2 grid of photo cards ──
  function about() {
    const A = N.about;
    if (!A) return '';
    const rows = A.timeline.map(t => `<li><span>${esc(t.name)}</span><em>${esc(t.when)}</em></li>`).join('');
    const contact = A.contact.filter(c => c.href).map(c => `<a href="${esc(c.href)}" target="_blank" rel="noopener">${esc(c.label)}</a>`).join('');
    const cards = A.cards.map(c => {
      const open = c.href ? `a href="${esc(c.href)}"${/^https?:/.test(c.href) ? ' target="_blank" rel="noopener"' : ''}` : 'div';
      const media = c.pixel
        ? `<img class="ab-pixel" src="${esc(c.pixel)}" alt="${esc(c.alt)}" loading="lazy">`
        : `<img src="${esc(c.src)}" alt="${esc(c.alt)}" loading="lazy">`;
      return `<${open} class="ab-card${c.hot ? ' hot' : ''}"><b>${esc(c.title)}</b><span class="ab-media">${media}</span></${c.href ? 'a' : 'div'}>`;
    }).join('');
    return `<section class="reveal" id="about"><h2 class="label">ABOUT</h2><p class="sec-lead">A few things about me, past the work.</p>
      <div class="ab">
        <div class="ab-frame"><div class="ab-intro">
          <h3>${esc(A.name)}</h3>
          <div class="ab-role"><span class="ab-tag">${esc(A.role)}</span><span class="ab-circled">${esc(A.circled)}<svg viewBox="0 0 160 52" preserveAspectRatio="none" aria-hidden="true"><path d="M150 18C138 4 40 2 14 14S8 46 62 48s92-8 92-24c0-9-16-14-30-16"/></svg></span></div>
          <p class="ab-text">${esc(A.intro)}</p>
          <ul class="ab-time">${rows}</ul>
          <div class="ab-links"><a class="ab-cta" href="${esc(A.cta.href)}">${esc(A.cta.label)}</a>${contact}</div>
        </div></div>
        <div class="ab-grid">${cards}</div>
      </div></section>`;
  }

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
        <figcaption><b>${esc(c.name)}</b><span class="play-desc">${esc(c.desc || '')}</span><span class="play-what">${esc(c.what || '')}</span>${c.href
          ? `<a class="play-end" href="${esc(c.href)}" target="_blank" rel="noopener">Visit</a>`
          : `<span class="play-end">${esc(c.year || '')}</span>`}</figcaption>
      </figure>`).join('');
    // the first 4 clips show here; "View all" opens every clip on a draggable canvas (js/yard.js)
    const all = clips.length + (N.yardMore || []).length, more = all > 4;
    return `<section class="reveal" id="playground"><h2 class="label">PLAYGROUND</h2><div class="sec-row"><p class="sec-lead">Small interactions and motion studies, mostly made for fun.</p>${more
        ? `<button class="view-all" type="button" aria-haspopup="dialog">View all (${all})</button>` : ''}</div>
      <div class="motion${more ? ' is-short' : ''}" id="play-grid">${items}</div></section>`;
  }
  // ── kind words ──
  function kindWords() {
    const q = sec('ideas', 'quotes');
    if (!q) return '';
    // each note is a shiny blue postage stamp; js/hang.js tilts it under the pointer (or the phone's gyroscope)
    // and opens long notes in a pop-up
    const cards = q.items.map(it => `<li class="kw-stamp">
        <div class="kw-paper"><figure class="quote kw-inner">
          <div class="quote-body">${it.text.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</div>
          <button class="quote-more" type="button" hidden>Read more</button>
          <figcaption>
            <span><b>${esc(it.name)}</b><small>${esc(it.org)}</small></span></figcaption>
        <i class="kw-holo" aria-hidden="true"></i><i class="kw-glare" aria-hidden="true"></i>
        </figure></div>
      </li>`).join('');
    return section('KIND WORDS', `<p class="lede">Notes from people I've worked with.</p>
      <ul class="kw">${cards}</ul>`);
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
    // a centred column of cards on a black-to-blue band: logo, name, what I use it for, and a tag
    const notes = N.toolNotes || {}, kinds = N.toolKinds || {};
    const rows = Object.entries(N.tools).map(([name, domain]) =>
      `<li class="tool-row"><span class="tool-logo"><img src="${favicon(domain)}" alt="" loading="lazy"></span>
        <span class="tool-text"><b>${esc(name)}</b>${notes[name] ? `<small>${esc(notes[name])}</small>` : ''}</span>
        ${kinds[name] ? `<span class="tool-kind">${esc(kinds[name])}</span>` : ''}</li>`).join('');
    const practice = (C.skills.sections.find(s => s.title === 'Practice') || {}).items || [];
    return `<section class="reveal tools-band" id="tools"><h2 class="label tools-title">Tools I use</h2>
      <p class="tools-sub">The kit I reach for every day, from first sketch to shipped code.</p>
      <ul class="tool-list">${rows}</ul>
      ${practice.length ? `<p class="practice">Day to day: ${practice.map(esc).join(' · ')}.</p>` : ''}</section>`;
  }

  // ── contact ──
  // ── footer: my name, then Navigate / Socials / More columns and a bottom bar ──
  function footer() {
    const links = sec('contact', 'links')?.items || [];
    const domains = { LinkedIn: 'linkedin.com', Instagram: 'instagram.com', Dribbble: 'dribbble.com', GitHub: 'github.com' };
    const nav = [['Intro', '#intro'], ['Selected works', '#work'], ['Playground', '#playground'], ['About', '#about'], ['Kind words', '#kind-words'], ['Tools I use', '#tools']]
      .map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('');
    const socials = links.map(l => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener"><img src="${favicon(domains[l.label])}" alt="" width="16" height="16" loading="lazy">${esc(l.label)}<span class="ft-arrow" aria-hidden="true">↗</span></a></li>`).join('');
    return `<h2 class="label ft-vh">SAY HELLO</h2>
      <div class="ft-top">
        <div class="ft-pitch">
          <p class="ft-big">Dev Chaudhary</p>
          <p class="ft-text">Somewhere between tech and design.</p>
        </div>
        <nav class="ft-col" aria-label="Pages"><h3>Navigate</h3><ul>${nav}</ul></nav>
        <div class="ft-col"><h3>Socials</h3><ul>${socials}</ul></div>
        <div class="ft-col"><h3>More</h3><ul>
          <li><a href="resume.pdf" target="_blank" rel="noopener">Resume (PDF)<span class="ft-arrow" aria-hidden="true">↗</span></a></li>
          <li><a href="game.html">Game mode</a></li>
          <li><a href="#main" class="ft-top-link">Back to top ↑</a></li>
        </ul></div>
      </div>
      <div class="ft-bar">
        <span>© ${new Date().getFullYear()} Dev Chaudhary</span>
        <div class="ft-badge" data-bestportfolio-badge></div><!-- the BestPortfolio strip lands here (live site only) -->
        <span>India · <time class="ft-clock"></time></span>
      </div>`;
  }

  // sections follow one another with plain white space between them
  main.innerHTML = hero() + [/* experience() is hidden for now */ work(), motion(), about(), kindWords(), /* running() is hidden for now */ tools()].filter(Boolean).join('');
  const ftBody = document.querySelector('.ft-body');
  if (ftBody) {
    ftBody.innerHTML = footer();
    // the bottom bar's clock, in my time zone
    const clock = ftBody.querySelector('.ft-clock');
    const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: N.tz || 'Asia/Kolkata' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 15000);
    ftBody.querySelector('.ft-top-link').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); });
  }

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
    const va = e.target.closest('.view-all');
    if (va) { window.Yard?.open(va); return; }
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

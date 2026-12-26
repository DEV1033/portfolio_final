// Hero dashboard: my GitHub, laid out like a SaaS app screenshot under the hero CTA.
// Live data: contributions, repo and follower counts via js/github.js.
(() => {
  'use strict';
  const box = document.getElementById('gh-dash');
  if (!box || !window.GitHubData) return;
  const user = box.dataset.user;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('en-US');
  const day = d => new Date(d + 'T00:00:00Z');
  const fmtDay = d => day(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const ICON = {
    overview: '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/>',
    repos: '<path d="M5 3.5h9.5v11H5a1.5 1.5 0 0 0-1.5 1.5V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M3.5 16A1.5 1.5 0 0 0 5 17.5h9.5v-3"/>',
    activity: '<path d="M2.5 10.5h3.5l2-4.5 3.5 9 2-4.5h4"/>',
    stars: '<path d="m10 3 2.1 4.4 4.8.6-3.5 3.3.9 4.7L10 13.8 5.7 16l.9-4.7L3.1 8l4.8-.6z"/>',
    people: '<circle cx="7.5" cy="7" r="2.8"/><path d="M2.5 16c.6-2.6 2.6-4 5-4s4.4 1.4 5 4"/><path d="M13 4.5a2.6 2.6 0 0 1 0 5M14.5 12.3c1.6.4 2.6 1.6 3 3.7"/>',
    ext: '<path d="M8 4.5H4.5v11h11V12M11 3.5h5.5V9M16.5 3.5 9 11"/>',
  };
  const svg = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true">${ICON[k]}</svg>`;
  const prof = `https://github.com/${encodeURIComponent(user)}`;

  // ── the frame: window chrome, app sidebar, header; panels fill in when data lands ──
  box.innerHTML = `
    <div class="gd-frame"><div class="gd-win">
      <div class="gd-chrome"><span class="gd-dots"><i></i><i></i><i></i></span><span class="gd-url">github.com/${esc(user)}</span><span></span></div>
      <div class="gd-app">
        <nav class="gd-side" aria-label="GitHub">
          <a class="gd-me" href="${prof}" target="_blank" rel="noopener"><img src="https://github.com/${encodeURIComponent(user)}.png?size=64" alt="" width="28" height="28" loading="lazy"><span><b>${esc(user)}</b><small>GitHub</small></span></a>
          <a class="on" href="${prof}" target="_blank" rel="noopener">${svg('overview')}Overview</a>
          <a href="${prof}?tab=repositories" target="_blank" rel="noopener">${svg('repos')}Repositories</a>
          <a href="${prof}?tab=overview" target="_blank" rel="noopener">${svg('activity')}Activity</a>
          <a href="${prof}?tab=stars" target="_blank" rel="noopener">${svg('stars')}Stars</a>
          <a href="${prof}?tab=followers" target="_blank" rel="noopener">${svg('people')}Followers</a>
        </nav>
        <div class="gd-main">
          <header class="gd-head">
            <div><small>${esc(user)} / overview</small><h3>Overview</h3></div>
            <div class="gd-actions"><span class="gd-pill">Last 12 months</span><a class="gd-btn" href="${prof}" target="_blank" rel="noopener">Open GitHub ${svg('ext')}</a></div>
          </header>
          <div class="gd-kpis">${'<div class="gd-card gd-kpi sk"></div>'.repeat(4)}</div>
          <div class="gd-card gd-heat sk"></div>
        </div>
      </div>
    </div></div>
    <div class="gd-tip" role="status" hidden></div>`;

  const $ = s => box.querySelector(s);
  const tip = $('.gd-tip');
  const showTip = (html, x, y) => {
    const r = box.getBoundingClientRect();
    tip.innerHTML = html; tip.hidden = false;
    const w = tip.offsetWidth;
    tip.style.left = `${Math.max(8, Math.min(r.width - w - 8, x - r.left - w / 2))}px`;
    tip.style.top = `${y - r.top - tip.offsetHeight - 12}px`;
  };
  const hideTip = () => { tip.hidden = true; };

  // ── panels ──
  function kpis(gh) {
    const last = gh.days.slice(-30).reduce((a, d) => a + d.count, 0);
    const prev = gh.days.slice(-60, -30).reduce((a, d) => a + d.count, 0);
    const delta = last - prev;
    const share = gh.days.length ? Math.round(gh.activeDays / gh.days.length * 100) : 0;
    const tiles = [
      ['Contributions', nf.format(gh.total), `<em class="${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}</em> last 30 days vs the 30 before`],
      ['Active days', nf.format(gh.activeDays), `${share}% of the year`],
      gh.streak ? ['Current streak', `${gh.streak}<span>d</span>`, 'days in a row'] : ['Best day', gh.best ? nf.format(gh.best.count) : '—', gh.best ? `contributions on ${fmtDay(gh.best.date)}` : ''],
      ['Public repos', gh.repos ?? '—', gh.followers != null ? `${gh.followers} followers` : 'on GitHub'],
    ];
    $('.gd-kpis').innerHTML = tiles.map(([l, v, s]) => `<div class="gd-card gd-kpi"><small>${l}</small><b>${v}</b><p>${s}</p></div>`).join('');
  }

  // the year as a heatmap, one cell per day, in blues
  function heat(gh) {
    const el = $('.gd-heat');
    el.classList.remove('sk');
    const first = day(gh.days[0].date).getUTCDay();
    const cols = Math.ceil((gh.days.length + first) / 7);
    const marks = [];
    let lastM = -1;
    gh.days.forEach((d, i) => {
      const dt = day(d.date), m = dt.getUTCMonth();
      if (dt.getUTCDay() === 0 && m !== lastM) { lastM = m; marks.push([Math.floor((i + first) / 7) + 1, dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })]); }
    });
    // a month that starts too close to the next one has no room for its label
    const months = marks.filter((mk, j) => !marks[j + 1] || marks[j + 1][0] - mk[0] >= 3)
      .map(([c, t]) => `<span style="grid-column:${c}">${t}</span>`).join('');
    const cells = '<i class="pad"></i>'.repeat(first) + gh.days.map((d, i) => `<i class="l${d.level}" data-i="${i}"></i>`).join('');
    el.innerHTML = `
      <div class="gd-card-head"><div><h4>Contribution calendar</h4><p>${nf.format(gh.activeDays)} active days in the last year</p></div>
        <div class="gd-legend">Less <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> More</div></div>
      <div class="gd-cal" style="--cols:${cols}" tabindex="0" aria-label="${esc(`${gh.total} contributions in the last year`)}">
        <div class="gd-months">${months}</div><div class="gd-cells">${cells}</div>
      </div>`;
    const cal = el.querySelector('.gd-cal');
    cal.scrollLeft = cal.scrollWidth;
    cal.addEventListener('pointerover', e => {
      const c = e.target.closest('[data-i]');
      if (!c) return hideTip();
      const d = gh.days[+c.dataset.i], r = c.getBoundingClientRect();
      showTip(`<b>${d.count}</b> contribution${d.count === 1 ? '' : 's'}<small>${fmtDay(d.date)}</small>`, r.left + r.width / 2, r.top);
    });
    cal.addEventListener('pointerleave', hideTip);
  }

  window.GitHubData.load(window.GitHubData.create(user)).then(gh => {
    if (gh.status !== 'ok') {
      box.querySelectorAll('.sk').forEach(s => s.classList.remove('sk'));
      $('.gd-kpis').innerHTML = '';
      $('.gd-heat').innerHTML = `<div class="gd-card-head"><div><h4>GitHub is out of reach right now</h4><p>Open my profile to see my activity.</p></div></div>`;
      return;
    }
    kpis(gh); heat(gh);
  });
})();

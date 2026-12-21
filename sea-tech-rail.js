/* Seattle only (owner, Dec 17, 2026): the two side boxes that linked to New York City Scream and
   The Boston Rambler now carry tech instead. Left: the newest tech stories (Anthropic, OpenAI and
   Washington State companies first, in the order they sit in STORIES). Right: Washington State tech
   companies, official sites only. The "Our Other Publications" menu is not touched. */
(() => {
  'use strict';
  const WA = [
    ['Microsoft', 'Redmond', 'https://news.microsoft.com/'],
    ['Amazon', 'Seattle', 'https://www.aboutamazon.com/'],
    ['T-Mobile', 'Bellevue', 'https://www.t-mobile.com/news'],
    ['Expedia Group', 'Seattle', 'https://www.expediagroup.com/'],
    ['Zillow', 'Seattle', 'https://www.zillow.com/'],
    ['Valve', 'Bellevue', 'https://www.valvesoftware.com/'],
    ['Nintendo of America', 'Redmond', 'https://www.nintendo.com/'],
    ['F5', 'Seattle', 'https://www.f5.com/'],
    ['Smartsheet', 'Bellevue', 'https://www.smartsheet.com/'],
    ['Redfin', 'Seattle', 'https://www.redfin.com/'],
    ['Blue Origin', 'Kent', 'https://www.blueorigin.com/'],
    ['Bungie', 'Bellevue', 'https://www.bungie.net/']
  ];
  const css = document.createElement('style');
  css.id = 'seaTechRailCss';
  css.textContent = [
    '.seatech{display:block;box-sizing:border-box;width:100%;margin:0 0 12px;padding:14px 14px 10px;border:1px solid rgba(255,255,255,.16);border-radius:14px;background:#0D0D0F;color:#fff;text-align:left}',
    '.seatech h3{margin:0 0 8px;font:700 12px/1.2 var(--f-tx,system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;color:#F3E9D2}',
    '.seatech ul{list-style:none;margin:0;padding:0}',
    '.seatech li{border-top:1px solid rgba(255,255,255,.08)}',
    '.seatech li:first-child{border-top:0}',
    '.seatech a{display:block;padding:7px 0;color:#fff!important;text-decoration:none;font:600 13px/1.3 var(--f-tx,system-ui,sans-serif)}',
    '.seatech a:hover{text-decoration:underline;text-underline-offset:3px}',
    '.seatech small{display:block;font:400 11px/1.3 var(--f-tx,system-ui,sans-serif);color:rgba(255,255,255,.62);margin-top:2px}',
    '.seatech .all{margin-top:6px;font-size:12px;color:#F3E9D2!important}'
  ].join('');
  document.head.appendChild(css);
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function techStories() {
    try { return (STORIES || []).filter(s => /^tech-/.test(s.slug)).slice(0, 6); } catch (_) { return []; }
  }
  function storiesBox() {
    const box = document.createElement('div');
    box.className = 'seatech';
    box.setAttribute('aria-label', 'Tech news');
    const list = techStories().map(s => '<li><a href="/?story=' + encodeURIComponent(s.slug) + '">' + esc(s.title) + '</a></li>').join('');
    box.innerHTML = '<h3>Tech News</h3><ul>' + list + '</ul><a class="all" href="/?section=tech">All tech stories →</a>';
    return box;
  }
  function companiesBox() {
    const box = document.createElement('div');
    box.className = 'seatech';
    box.setAttribute('aria-label', 'Washington State tech companies');
    box.innerHTML = '<h3>Washington Tech Companies</h3><ul>' + WA.map(([n, c, u]) =>
      '<li><a href="' + u + '" target="_blank" rel="noopener">' + esc(n) + '<small>' + esc(c) + ', Washington</small></a></li>').join('') + '</ul>';
    return box;
  }
  function swap() {
    document.querySelectorAll('.np-set.np-rail, .np-set.np-phone').forEach((g, i) => {
      const tiles = g.querySelectorAll(':scope > a.news-promo');
      if ((!tiles.length && !g.hasAttribute("data-local-rail")) || g.dataset.seatech) return;
      tiles.forEach(t => t.remove());
      g.dataset.seatech = '1';
      g.setAttribute('aria-label', 'Tech');
      /* no tech news box: all news is Seattle music news (owner, Dec 21, 2026) */
      if (g.classList.contains('np-phone')) { g.prepend(companiesBox()); return; }
      const rails = [...document.querySelectorAll('.np-set.np-rail')];
      if (rails.indexOf(g) !== 0) g.prepend(companiesBox());
    });
  }
  const run = () => { try { swap(); } catch (_) {} };
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') run(); else document.addEventListener('DOMContentLoaded', run);
})();

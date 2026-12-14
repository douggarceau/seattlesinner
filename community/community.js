/* News site chat room and bulletin board. One template for every news site, built from the Quartzsite boards.
   Master copy: douggarceau-site/community/community.js. Each news site keeps a copy at /community/community.js.
   Put this above the site footer:
     <section id="community" data-site="hurricane" data-tz="America/New_York" aria-label="Reader chat room and bulletin board"></section>
     <script src="/community/community.js?v=1" defer></script>
   data-site must match a key in tools/news-boards/worker.js. Reading is open; posting asks for a site account sign-in
   (accounts/account.js). Nothing but a "opens soon" note shows until the news-boards worker answers. */
(function () {
  'use strict';
  var API = 'https://news-boards.douggarceau.workers.dev';
  var root = document.getElementById('community');
  if (!root) return;
  var SITE = root.getAttribute('data-site') || '';
  var TZ = root.getAttribute('data-tz') || 'America/New_York';
  var KINDS = (root.getAttribute('data-kinds') || 'Announcements,Events,For Sale,Wanted,Lost and Found,Help Wanted,Community Talk').split(',');
  var CHAT = SITE + '-chat', BOARD = SITE + '-board';
  var ready = false, tab = 'chat', kind = '', timer = null, seen = false, photo = '';

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var hdr = function () { var h = { 'Content-Type': 'application/json' }, a = window.SiteAccount ? window.SiteAccount.header() : {}; for (var k in a) h[k] = a[k]; return h; };
  function when(t) { var d = new Date(t); try { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: TZ }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ }); } catch (e) { return d.toLocaleString(); } }
  function get(board) { return fetch(API + '/posts?board=' + encodeURIComponent(board)).then(function (r) { return r.json(); }); }
  function send(body) { return fetch(API + '/posts', { method: 'POST', headers: hdr(), body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
  function report(id, bt) { fetch(API + '/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id }) }).then(function () { bt.textContent = 'Reported. Thank you.'; bt.disabled = true; }); }
  var hp = '<input name="website" tabindex="-1" autocomplete="off" class="cm-hp" aria-hidden="true">';

  // The story open right now, so a bulletin board post can link back to it.
  function story() {
    var slug = '', title = '';
    try { if (typeof STATE !== 'undefined' && STATE.view === 'read' && STATE.story) slug = STATE.story; } catch (e) {}
    if (!slug) slug = new URLSearchParams(location.search).get('story') || ((location.pathname.match(/^\/s\/([^/]+)/) || [])[1]) || '';
    if (slug) {
      try { var all = (typeof STORIES !== 'undefined' ? STORIES : []).concat(window.ALL_STORIES || []); for (var i = 0; i < all.length; i++) if (all[i].slug === slug) { title = all[i].title || all[i].headline || ''; break; } } catch (e) {}
      if (!title) title = document.title.split(' | ')[0];
    }
    return { slug: slug, title: title };
  }

  var css = '#community{margin:28px 0;padding:0 16px}#community .cm{max-width:980px;margin:0 auto;border:1px solid rgba(255,255,255,.22);border-radius:10px;padding:18px;background:rgba(255,255,255,.04);color:inherit;font-family:inherit}' +
    '#community h2{margin:0 0 4px;font-size:22px}#community .cm-sub{margin:0 0 14px;opacity:.8;font-size:14px}' +
    '#community .cm-tabs,#community .cm-kinds{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}' +
    '#community button{font:inherit;cursor:pointer}#community .cm-t,#community .cm-k{background:none;color:inherit;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:7px 14px;font-size:15px}' +
    '#community .cm-k{padding:4px 11px;font-size:13px}#community .cm-t[aria-pressed="true"],#community .cm-k[aria-pressed="true"]{background:#fff;color:#111;border-color:#fff}' +
    '#community .cm-go{background:#fff;color:#111;border:0;border-radius:6px;padding:9px 18px;font-weight:700;font-size:15px}' +
    '#community .cm-list{list-style:none;margin:0;padding:0}#community .cm-list li{border-top:1px solid rgba(255,255,255,.14);padding:10px 0}' +
    '#community .cm-chat{max-height:380px;overflow-y:auto;margin-bottom:12px}#community .cm-meta{display:block;font-size:12px;opacity:.75;margin-bottom:3px}' +
    '#community .cm-txt{white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere}#community .cm-h{display:block;font-weight:700;font-size:17px;margin-bottom:2px}' +
    '#community .cm-tag{display:inline-block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;border:1px solid rgba(255,255,255,.35);border-radius:4px;padding:1px 6px;margin-right:6px}' +
    '#community .cm-rep{display:block;background:none;border:0;color:inherit;opacity:.6;font-size:12px;text-decoration:underline;padding:0;margin-top:4px}#community .cm-chat .cm-rep{display:inline;margin-left:6px}' +
    '#community .cm-from{display:block;font-size:13px;margin-top:4px}#community .cm-from a{color:inherit}' +
    '#community form{display:grid;gap:8px;margin:0 0 14px}#community label{display:grid;gap:4px;font-size:13px}' +
    '#community input:not(.cm-hp),#community textarea,#community select{font:inherit;font-size:16px;padding:8px;border-radius:6px;border:1px solid #888;background:#fff;color:#111;width:100%;box-sizing:border-box}' +
    '#community .cm-hp{position:absolute;left:-9999px}#community textarea{min-height:0;height:auto;resize:vertical}#community .cm-chat textarea{height:64px}#community #cm-cf textarea{height:64px}#community .cm-row{display:grid;grid-template-columns:minmax(120px,1fr) 3fr auto;gap:8px;align-items:end}' +
    '#community .cm-msg{font-size:13px;min-height:1em;margin:0}#community .cm-soon{opacity:.8;font-style:italic}#community img.cm-ph{max-width:100%;max-height:420px;border-radius:8px;margin:6px 0}' +
    '@media(max-width:600px){#community .cm-row{grid-template-columns:1fr}}';

  function frame() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var site = root.getAttribute('data-name') || document.title.split(' | ').pop();
    root.innerHTML = '<div class="cm"><h2>Reader Chat Room and Bulletin Board</h2><p class="cm-sub">Talk with other ' + esc(site) + ' readers. Reading is open to everyone; posting needs a free account.</p>' +
      '<div class="cm-tabs" role="tablist"><button type="button" class="cm-t" data-tab="chat" aria-pressed="true">Chat Room</button><button type="button" class="cm-t" data-tab="board" aria-pressed="false">Bulletin Board</button></div><div id="cm-body"><p class="cm-soon">Loading…</p></div></div>';
    root.querySelectorAll('.cm-t').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-tab'); root.querySelectorAll('.cm-t').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); show(); }; });
  }

  function show() {
    clearInterval(timer);
    var body = document.getElementById('cm-body');
    if (!ready) { body.innerHTML = '<p class="cm-soon">The chat room and bulletin board open soon.</p>'; return; }
    if (tab === 'chat') chat(body); else board(body);
  }

  /* Chat room: newest at the bottom, refreshes every 6 seconds while it is on screen. */
  function chat(body) {
    body.innerHTML = '<ul class="cm-list cm-chat" id="cm-chat" aria-live="polite"><li class="cm-soon">Loading…</li></ul>' +
      '<form id="cm-cf" data-needs-account><div class="cm-row"><label>Name to show<input name="name" maxlength="40" autocomplete="nickname"></label>' +
      '<label>Message<textarea name="m" rows="2" maxlength="2000" required></textarea></label><button class="cm-go" type="submit">Send</button></div>' + hp + '<p class="cm-msg" role="status"></p></form>';
    var f = document.getElementById('cm-cf'), nm = localStorage.getItem('cm-name'); if (nm) f.name.value = nm;
    f.onsubmit = function (e) {
      e.preventDefault(); var msg = f.querySelector('.cm-msg'), fd = new FormData(f);
      try { localStorage.setItem('cm-name', fd.get('name') || ''); } catch (x) {}
      msg.textContent = 'Sending…';
      send({ board: CHAT, name: fd.get('name'), fields: [fd.get('m')], website: fd.get('website') }).then(function (j) {
        if (j.error) { msg.textContent = j.error; return; } f.m.value = ''; msg.textContent = ''; drawChat(true);
      }).catch(function () { msg.textContent = 'The message did not go through. Please try again.'; });
    };
    f.m.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (f.requestSubmit) f.requestSubmit(); } });
    drawChat(true);
    timer = setInterval(function () { if (tab === 'chat' && seen && !document.hidden) drawChat(false); }, 6000);
  }
  function drawChat(jump) {
    var el = document.getElementById('cm-chat'); if (!el) return;
    get(CHAT).then(function (j) {
      if (tab !== 'chat') return;
      var p = (j.posts || []).slice(0, 100).reverse();
      var atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
      el.innerHTML = p.length ? p.map(function (x) {
        return '<li><span class="cm-meta"><b>' + esc(x.name) + '</b> · ' + when(x.at) + '</span><span class="cm-txt">' + esc(x.fields[0]) + '</span> <button type="button" class="cm-rep" data-id="' + x.id + '">Report</button></li>';
      }).join('') : '<li class="cm-soon">No messages yet. Say hello.</li>';
      el.querySelectorAll('.cm-rep').forEach(function (b) { b.onclick = function () { report(+b.getAttribute('data-id'), b); }; });
      if (jump || atEnd) el.scrollTop = el.scrollHeight;
    }).catch(function () {});
  }

  /* Bulletin board: sections, optional photo, and a link back to the story it was posted from. */
  function board(body) {
    body.innerHTML = '<div class="cm-kinds"><button type="button" class="cm-k" data-k="" aria-pressed="' + !kind + '">All</button>' +
      KINDS.map(function (k) { return '<button type="button" class="cm-k" data-k="' + esc(k) + '" aria-pressed="' + (kind === k) + '">' + esc(k) + '</button>'; }).join('') + '</div>' +
      '<div id="cm-bf"><p><button type="button" class="cm-go" id="cm-open">Post a notice</button></p></div><ul class="cm-list" id="cm-posts"><li class="cm-soon">Loading…</li></ul>';
    body.querySelectorAll('.cm-k').forEach(function (b) { b.onclick = function () { kind = b.getAttribute('data-k'); body.querySelectorAll('.cm-k').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); drawBoard(); }; });
    document.getElementById('cm-open').onclick = form;
    drawBoard();
  }
  function form() {
    var box = document.getElementById('cm-bf'), s = story(); photo = '';
    box.innerHTML = '<form id="cm-pf" data-needs-account><label>Name to show<input name="name" maxlength="40" autocomplete="nickname"></label>' +
      '<label>Section<select name="kind">' + KINDS.map(function (k) { return '<option' + (k === kind ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></label>' +
      '<label>Headline<input name="h" maxlength="120" required></label><label>Your notice<textarea name="t" rows="4" maxlength="2000" required></textarea></label>' +
      '<label>How to reach you (optional; anyone can read it)<input name="c" maxlength="200"></label>' +
      '<label>Photo (optional)<input type="file" accept="image/*" name="ph"></label><img class="cm-ph" id="cm-prev" alt="" hidden>' +
      (s.slug ? '<label style="display:flex;gap:6px;align-items:center;font-size:14px"><input type="checkbox" name="link" checked style="width:auto"> Link it to the story “' + esc(s.title) + '”</label>' : '') +
      hp + '<p><button class="cm-go" type="submit">Post it</button></p><p class="cm-msg" role="status"></p></form>';
    var f = document.getElementById('cm-pf'), nm = localStorage.getItem('cm-name'); if (nm) f.name.value = nm;
    f.ph.onchange = function () { shrink(f.ph.files[0], function (d) { photo = d; var im = document.getElementById('cm-prev'); im.src = d; im.hidden = false; }); };
    f.onsubmit = function (e) {
      e.preventDefault(); var fd = new FormData(f), msg = f.querySelector('.cm-msg');
      try { localStorage.setItem('cm-name', fd.get('name') || ''); } catch (x) {}
      var link = s.slug && f.link && f.link.checked;
      msg.textContent = 'Posting…';
      send({ board: BOARD, kind: fd.get('kind'), name: fd.get('name'), fields: [fd.get('t'), fd.get('h'), fd.get('c') || ''], photo: photo,
        story: link ? s.slug : '', title: link ? s.title : '', website: fd.get('website') }).then(function (j) {
        if (j.error) { msg.textContent = j.error; return; }
        box.innerHTML = '<p>Your notice is up. Thank you.</p>'; photo = ''; drawBoard();
      }).catch(function () { msg.textContent = 'The post did not go through. Please try again.'; });
    };
  }
  function drawBoard() {
    var el = document.getElementById('cm-posts'); if (!el) return;
    get(BOARD).then(function (j) {
      if (tab !== 'board') return;
      var p = (j.posts || []).filter(function (x) { return !kind || x.kind === kind; });
      el.innerHTML = p.length ? p.map(function (x) {
        return '<li><span class="cm-meta">' + (x.kind ? '<span class="cm-tag">' + esc(x.kind) + '</span>' : '') + esc(x.name) + ' · ' + when(x.at) + '</span>' +
          (x.fields[1] ? '<span class="cm-h">' + esc(x.fields[1]) + '</span>' : '') +
          (x.photo ? '<img class="cm-ph" src="' + esc(x.photo) + '" alt="Photo posted by ' + esc(x.name) + '" loading="lazy">' : '') +
          '<span class="cm-txt">' + esc(x.fields[0]) + '</span>' +
          (x.fields[2] ? '<span class="cm-from"><b>Contact:</b> ' + esc(x.fields[2]) + '</span>' : '') +
          (x.story ? '<span class="cm-from">About: <a href="/?story=' + encodeURIComponent(x.story) + '">' + esc(x.title || 'this story') + '</a></span>' : '') +
          '<button type="button" class="cm-rep" data-id="' + x.id + '">Report this post</button></li>';
      }).join('') : '<li class="cm-soon">No notices' + (kind ? ' in ' + esc(kind) : '') + ' yet.</li>';
      el.querySelectorAll('.cm-rep').forEach(function (b) { b.onclick = function () { report(+b.getAttribute('data-id'), b); }; });
    }).catch(function () {});
  }
  function shrink(file, cb) {
    if (!file) return; var r = new FileReader();
    r.onload = function () { var img = new Image(); img.onload = function () { var s = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); var q = .8, d = c.toDataURL('image/jpeg', q); while (d.length > 550000 && q > .3) { q -= .15; d = c.toDataURL('image/jpeg', q); } cb(d); }; img.src = r.result; };
    r.readAsDataURL(file);
  }

  frame();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(root); else seen = true;
  fetch(API + '/health').then(function (r) { return r.json(); }).then(function (j) { ready = !!(j && j.ok); show(); }).catch(function () { show(); });
})();

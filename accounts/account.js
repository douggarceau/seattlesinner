/* Reader accounts for all sites. One log-in everywhere: the news sites' existing Supabase accounts (email, password, username).
   Reading stays open to everyone. Any form that sends something (method post, a text box, or data-needs-account) asks the
   visitor to sign in first, then sends. Search forms are left alone; data-no-account skips a form.
   Scripts can call SiteAccount.need(fn) before posting and send SiteAccount.header() with the request.
   Pages that already have the news sites' Subscribe / Log in box (#subBox) keep it; this adds "Forgot your password?" to it.
   Elsewhere a small "Sign in" link goes in [data-account-link] or at the end of the page footer.
   Password reset links come back to the page they were asked from (the address must be listed in Supabase's redirect URLs). */
(function () {
  var SB_URL = 'https://zldqymhtmhqyypzolxwq.supabase.co', SB_KEY = 'sb_publishable_rve_mz40jFF8Af0DJQZL3g_2u994LyG';
  // Hard rule: this never blocks anyone from reading or entering a page. It only asks for a sign-in when someone posts.
  var sb = null, session = null, dlg, mode = 'login', link, after = null;
  var recovering = /type=recovery/.test(location.hash) || /type=recovery/.test(location.search); // read before any client clears the link
  var css = '.acct-link{font:inherit;font-size:12px;background:none;border:0;padding:0;color:inherit;opacity:.8;text-decoration:underline;cursor:pointer}' +
    '.acct-box{border:1px solid var(--acct-fg);background:var(--acct-bg);color:var(--acct-fg);padding:22px;max-width:320px;width:90%;font-family:inherit;font-size:15px}.acct-box::backdrop{background:rgba(0,0,0,.6)}' +
    '.acct-box h2{font-size:18px;margin:0 0 12px}.acct-box label{display:block;font-size:13px;margin:10px 0 4px}' +
    '.acct-box input:not(.acct-hp){width:100%;box-sizing:border-box;padding:8px;background:#fff;color:#111;border:1px solid #888;font-size:16px}' +
    '.acct-box button{font:inherit;font-size:14px;cursor:pointer}.acct-go{margin-top:14px;width:100%;padding:9px;background:var(--acct-fg);color:var(--acct-bg);border:1px solid var(--acct-fg);font-weight:700}' +
    '.acct-alt,.acct-x{background:none;border:0;color:var(--acct-fg);text-decoration:underline;padding:0;margin-top:12px}.acct-x{float:right;margin:0;text-decoration:none;font-size:18px}' +
    '.acct-note{font-size:13px;margin:0 0 6px}.acct-err{color:var(--acct-fg);font-weight:700;font-size:13px;min-height:1em;margin-top:8px}.acct-hp{position:absolute;left:-9999px}' +
    '.acct-fgl{font:inherit;font-size:12px;background:none;border:0;padding:0;margin-top:6px;color:inherit;opacity:.85;text-decoration:underline;cursor:pointer}';
  function q(s) { return dlg.querySelector(s); }
  function vis(el, on) { el.style.setProperty('display', on ? '' : 'none', 'important'); } // site styles can override the hidden attribute
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    // take the page's own colors so the box matches each site
    var cs = getComputedStyle(document.body), bg = cs.backgroundColor, fg = cs.color;
    if (!bg || /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.documentElement).backgroundColor;
    if (!bg || /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { bg = '#0b1a2e'; fg = '#f3ead7'; }
    document.documentElement.style.setProperty('--acct-bg', bg); document.documentElement.style.setProperty('--acct-fg', fg || '#f3ead7');
    dlg = document.createElement('dialog'); dlg.className = 'acct-box';
    dlg.innerHTML = '<button type="button" class="acct-x" aria-label="Close">&times;</button><h2></h2><p class="acct-note"></p><form>' +
      '<label for="acct-email">Email</label><input id="acct-email" type="email" autocomplete="email">' +
      '<label for="acct-user">Username</label><input id="acct-user" type="text" maxlength="32" autocomplete="username">' +
      '<label for="acct-pw">Password</label><input id="acct-pw" type="password" minlength="8">' +
      '<input class="acct-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="acct-err" role="alert"></div><button class="acct-go" type="submit"></button></form>' +
      '<button type="button" class="acct-alt acct-sw"></button><br><button type="button" class="acct-alt acct-fg">Forgot your password?</button>';
    document.body.appendChild(dlg);
    q('.acct-x').onclick = function () { dlg.close(); };
    dlg.addEventListener('cancel', function (e) { if (recovering) e.preventDefault(); });
    dlg.addEventListener('close', function () { after = null; });
    q('.acct-sw').onclick = function () { setMode(mode === 'login' ? 'register' : 'login'); };
    q('.acct-fg').onclick = function () { setMode('forgot'); };
    q('form').onsubmit = submit;
  }
  function setMode(m) {
    mode = m;
    var rows = { login: ['email', 'pw'], register: ['email', 'user', 'pw'], forgot: ['email'], reset: ['pw'] }[m];
    ['email', 'user', 'pw'].forEach(function (k) { var on = rows.indexOf(k) > -1; vis(q('label[for=acct-' + k + ']'), on); vis(q('#acct-' + k), on); q('#acct-' + k).required = on; });
    q('h2').textContent = { login: 'Sign in', register: 'Create an account', forgot: 'Reset your password', reset: 'Choose a new password' }[m];
    q('.acct-go').textContent = { login: 'Sign in', register: 'Create account', forgot: 'Email me a reset link', reset: 'Save new password' }[m];
    q('.acct-sw').textContent = m === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in';
    vis(q('.acct-sw'), m !== 'reset'); vis(q('.acct-fg'), m === 'login');
    q('label[for=acct-pw]').textContent = m === 'reset' ? 'New password' : 'Password';
    q('#acct-pw').autocomplete = m === 'login' ? 'current-password' : 'new-password';
    q('.acct-err').textContent = '';
    q('.acct-note').textContent = m === 'forgot' ? 'Enter the email you signed up with.' : (after && m === 'login' ? 'Please sign in or create an account to post. Reading stays open to everyone.' : '');
  }
  function open(m) { setMode(m); if (!dlg.open) dlg.showModal(); var f = q(m === 'reset' ? '#acct-pw' : '#acct-email'); f.focus(); }
  function submit(e) {
    e.preventDefault();
    var err = q('.acct-err'), go = q('.acct-go'), note = q('.acct-note');
    var email = q('#acct-email').value.trim(), pw = q('#acct-pw').value, user = q('#acct-user').value.trim();
    if (q('.acct-hp').value) return;
    if (mode !== 'reset' && !/^\S+@\S+\.\S+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; return; }
    if (mode !== 'forgot' && pw.length < 8) { err.textContent = 'Passwords need at least 8 characters.'; return; }
    if (mode === 'register' && !/^[A-Za-z0-9_.-]{3,32}$/.test(user)) { err.textContent = 'Username: 3 to 32 letters, numbers, or _ . -'; return; }
    err.textContent = ''; go.disabled = true;
    var here = location.origin + location.pathname, p;
    if (mode === 'login') p = sb.auth.signInWithPassword({ email: email, password: pw });
    else if (mode === 'register') p = sb.auth.signUp({ email: email, password: pw, options: { data: { username: user }, emailRedirectTo: here } });
    else if (mode === 'forgot') p = sb.auth.resetPasswordForEmail(email, { redirectTo: here });
    else p = sb.auth.updateUser({ password: pw });
    p.then(function (r) {
      if (r.error) throw r.error;
      if (mode === 'forgot') { note.textContent = 'If that email has an account, a reset link is on its way.'; return; }
      if (mode === 'register' && !(r.data && r.data.session)) { note.textContent = 'Check your email to confirm your account, then sign in.'; setMode('login'); q('.acct-note').textContent = 'Check your email to confirm your account, then sign in.'; return; }
      recovering = false;
      var fn = after; after = null; dlg.close(); if (fn) fn();
    }).catch(function (x) {
      var m = (x && x.message) || '';
      err.textContent = /invalid login/i.test(m) ? 'That email and password do not match.' : /already registered|already exists/i.test(m) ? 'That email already has an account. Please sign in.' : /rate limit|too many/i.test(m) ? 'Too many tries. Please wait a few minutes.' : (m || 'Please try again.');
    }).then(function () { go.disabled = false; });
  }
  function need(fn) { if (!sb || session) return fn(); after = fn; open('login'); }
  window.SiteAccount = {
    need: need,
    header: function () { return session ? { Authorization: 'Bearer ' + session.access_token } : {}; },
    user: function () { return session && session.user ? (session.user.user_metadata && session.user.user_metadata.username) || session.user.email : null; }
  };
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!sb || session || !f || !f.tagName || f.closest('.acct-box') || f.closest('#subBox') || f.hasAttribute('data-no-account')) return;
    var sends = f.hasAttribute('data-needs-account') || (f.method || '').toLowerCase() === 'post' || f.querySelector('textarea');
    if (!sends || f.getAttribute('role') === 'search') return;
    e.preventDefault(); e.stopImmediatePropagation();
    need(function () { if (f.requestSubmit) f.requestSubmit(); else f.submit(); });
  }, true);
  // put the link in the footer that is actually showing (some sites draw their footer after loading)
  function place(p) {
    var fs = [].slice.call(document.querySelectorAll('footer,[role=contentinfo]')).filter(function (f) { return f.offsetParent && !f.closest('.acct-box'); });
    var to = fs.length ? fs[fs.length - 1] : document.body;
    if (p.parentNode !== to) to.appendChild(p);
  }
  function show() {
    var box = document.getElementById('subBox');
    var nb = document.getElementById('nbSub');
    if (box && (box.offsetParent || (nb && nb.offsetParent))) { // only when that box can actually be reached on this page // the news sites' own Subscribe / Log in box stays; add the reset link under it
      if (!box.querySelector('.acct-fgl')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'acct-fgl'; b.textContent = 'Forgot your password?'; b.onclick = function () { open('forgot'); }; box.appendChild(b); }
      vis(box.querySelector('.acct-fgl'), !session); return;
    }
    if (!link) {
      link = document.createElement('button'); link.type = 'button'; link.className = 'acct-link';
      var spot = document.querySelector('[data-account-link]');
      if (spot) spot.appendChild(link); else { var p = document.createElement('div'); p.className = 'acct-row'; p.style.cssText = 'text-align:center;margin:10px 0;display:block !important;visibility:visible !important'; /* a div, since some footers hide every p */ p.appendChild(link); place(p); var n = 0, t = setInterval(function () { place(p); if (++n > 15) clearInterval(t); }, 1000); }
    }
    if (session) { link.textContent = 'Signed in as ' + SiteAccount.user() + ' · Sign out'; link.onclick = function () { sb.auth.signOut(); }; }
    else { link.textContent = 'Sign in'; link.onclick = function () { open('login'); }; }
  }
  function start() {
    var urls = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm', 'https://esm.sh/@supabase/supabase-js@2'];
    (function load(i) {
      if (i >= urls.length) return; // library could not load: pages work as before, nothing shown
      import(urls[i]).then(function (m) {
        sb = m.createClient(SB_URL, SB_KEY); build();
        sb.auth.onAuthStateChange(function (ev, s) {
          session = s; show();
          if (ev === 'PASSWORD_RECOVERY') { recovering = true; open('reset'); }
        });
        sb.auth.getSession().then(function (r) { session = r.data.session; show(); if (recovering && session) open('reset'); });
      }).catch(function () { load(i + 1); });
    })(0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

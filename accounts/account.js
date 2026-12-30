/* Reader accounts for all sites. One log-in everywhere: the news sites' existing Supabase accounts (email, password, username).
   Reading never needs an account, and nothing for accounts loads when a page opens.
   Nothing can be sent without a registered account whose email address is confirmed (Supabase sends the confirmation link):
   posting, comments, chat, any form that sends something and any email link ask for a sign-in first.
   The sign-in library loads at that moment. SiteAccount.need(fn) does the same for scripts.
   Pages with the news sites' Log in box (#subBox) get a "Forgot your password?" link in it.
   A "Signed in as ... · Sign out" link shows only where a page puts an empty [data-account-link].
   Password reset links come back to the page they were asked from (the address must be listed in Supabase's redirect URLs). */
(function () {
  var SB_URL = 'https://zldqymhtmhqyypzolxwq.supabase.co', SB_KEY = 'sb_publishable_rve_mz40jFF8Af0DJQZL3g_2u994LyG';
  var TOKEN_KEY = 'sb-zldqymhtmhqyypzolxwq-auth-token';
  // Hard rule: this never blocks anyone from reading or entering a page. It only asks for a sign-in when someone posts.
  var sb = null, session = null, dlg, mode = 'login', link, after = null, loading = null, failed = false;
  var recovering = /type=recovery/.test(location.hash) || /type=recovery/.test(location.search); // read before any client clears the link
  function confirmed(x) { var u = x && x.user; return !!(u && (u.email_confirmed_at || u.confirmed_at)); } // the email address was confirmed by its link
  function stored() { try { var v = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null'); return v ? (v.access_token ? v : v.currentSession || null) : null; } catch (e) { return null; } }
  var css = '.acct-link{font:inherit;font-size:12px;background:none;border:0;padding:0;color:inherit;opacity:.8;text-decoration:underline;cursor:pointer}' +
    '.acct-box{border:1px solid var(--acct-fg);background:var(--acct-bg);color:var(--acct-fg);padding:22px;max-width:320px;width:90%;font-family:inherit;font-size:15px}.acct-box::backdrop{background:rgba(0,0,0,.6)}' +
    '.acct-box h2{font-size:18px;margin:0 0 12px}.acct-box label{display:block;font-size:13px;margin:10px 0 4px}' +
    '.acct-box input:not(.acct-hp){width:100%;box-sizing:border-box;padding:8px;background:#FFFFFF;color:#060606;border:1px solid #888888;font-size:16px}' +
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
    if (!bg || /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { bg = '#080808'; fg = '#C4C4C4'; }
    document.documentElement.style.setProperty('--acct-bg', bg); document.documentElement.style.setProperty('--acct-fg', fg || '#C4C4C4');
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
      recovering = false; if (r.data && r.data.session) session = r.data.session;
      var fn = after; after = null; dlg.close(); if (fn) fn();
    }).catch(function (x) {
      var m = (x && x.message) || '';
      err.textContent = /invalid login/i.test(m) ? 'That email and password do not match.' : /already registered|already exists/i.test(m) ? 'That email already has an account. Please sign in.' : /rate limit|too many/i.test(m) ? 'Too many tries. Please wait a few minutes.' : (m || 'Please try again.');
    }).then(function () { go.disabled = false; });
  }
  // Load the sign-in library only when someone needs it.
  function ready() {
    if (loading) return loading;
    var urls = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm', 'https://esm.sh/@supabase/supabase-js@2'];
    loading = new Promise(function (res, rej) {
      (function load(i) {
        if (i >= urls.length) { failed = true; return rej(); } // library could not load: posting goes ahead as before
        import(urls[i]).then(function (m) {
          sb = m.createClient(SB_URL, SB_KEY); build();
          sb.auth.onAuthStateChange(function (ev, s) {
            session = s; show();
            if (ev === 'PASSWORD_RECOVERY') { recovering = true; open('reset'); }
          });
          sb.auth.getSession().then(function (r) { session = r.data.session; show(); if (recovering && session) open('reset'); res(); }, function () { res(); });
        }).catch(function () { load(i + 1); });
      })(0);
    });
    return loading;
  }
  function need(fn) {
    if (confirmed(session)) return fn();
    ready().then(function () {
      if (confirmed(session)) return fn();
      after = fn; open('login');
      if (session) q('.acct-note').textContent = 'Please confirm your email address first, using the link in the confirmation email.';
    }, function () { fn(); });
  }
  window.SiteAccount = {
    need: need,
    header: function () { var s = session || stored(); return s && s.access_token ? { Authorization: 'Bearer ' + s.access_token } : {}; },
    user: function () { var s = session || stored(), u = s && s.user; return u ? (u.user_metadata && u.user_metadata.username) || u.email : null; }
  };
  // Nothing is sent without a registered, confirmed account: any form that sends something (method post, a text box,
  // or data-needs-account), any email link and anything marked data-needs-account asks for a sign-in first.
  // Search forms are left alone; data-no-account skips a form. Reading never needs an account.
  function blocked() { return failed || confirmed(session); }
  document.addEventListener('submit', function (e) {
    var f = e.target; if (blocked() || !f || !f.tagName || f.closest('.acct-box') || f.closest('#subBox') || f.hasAttribute('data-no-account')) return;
    var sends = f.hasAttribute('data-needs-account') || (f.method || '').toLowerCase() === 'post' || f.querySelector('textarea');
    if (!sends || f.getAttribute('role') === 'search') return;
    e.preventDefault(); e.stopImmediatePropagation();
    need(function () { if (f.requestSubmit) f.requestSubmit(); else f.submit(); });
  }, true);
  document.addEventListener('click', function (e) {
    if (blocked()) return;
    var a = e.target.closest && e.target.closest('a[href^="mailto:"],[data-needs-account]:not(form)');
    if (!a || a.closest('.acct-box')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    need(function () { a.click(); });
  }, true);
  function show() {
    var spot = document.querySelector('[data-account-link]');
    if (!spot) return;
    if (!link) { link = document.createElement('button'); link.type = 'button'; link.className = 'acct-link'; spot.appendChild(link); }
    if (session) { link.textContent = 'Signed in as ' + SiteAccount.user() + ' · Sign out'; link.onclick = function () { sb.auth.signOut(); }; }
    else { link.textContent = 'Sign in'; link.onclick = function () { open('login'); }; }
  }
  function start() {
    // the news sites' own Log in box: add a reset link that loads the library only when pressed
    var f = document.getElementById('sbF') || document.getElementById('subBox');
    if (f && !f.querySelector('.acct-fgl')) {
      var st = document.createElement('style'); st.textContent = '.acct-fgl{font:inherit;font-size:12px;background:none;border:0;padding:0;margin-top:6px;color:inherit;opacity:.85;text-decoration:underline;cursor:pointer}'; document.head.appendChild(st);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'acct-fgl'; b.textContent = 'Forgot your password?';
      b.onclick = function () { ready().then(function () { open('forgot'); }, function () {}); }; f.appendChild(b);
    }
    if (recovering || (document.querySelector('[data-account-link]') && stored())) ready().catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

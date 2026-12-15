/* One Contribute button on every site (owner's rule, Dec 15, 2026: "every single site needs one button that says Contribute").
   It goes to the pay page (credit card through Stripe, and Bitcoin). Load it last on every page:
     <script src="/contribute.js?v=1" data-pay="/support.html#support" defer></script>
   Other scripts add their own support buttons with other wording ("Support local media", "Help cover the costs",
   "Support This Site"). This keeps exactly one, named Contribute, and hides the rest, even ones added later.
   Master copy: douggarceau-site/contribute.js. Every site keeps an identical copy at /contribute.js. */
(function () {
  'use strict';
  var me = document.currentScript;
  var PAY = (me && me.getAttribute('data-pay')) || '/support.html#support';
  var WORDS = /^(support local media|help cover the costs|support this site|support us|support|donate|contribute)\s*→?$/i;
  // Where the one button should live, best first: the main menu bar on each kind of site.
  var HOMES = ['a.don27', 'a.nd-help', 'a.nav-don', 'nav a', 'header a', '.sup27 a', 'a'];
  var busy = false;

  function candidates() {
    return [].slice.call(document.querySelectorAll('a,button')).filter(function (a) {
      if (a.closest('#support,.qzdon,.btcbox,.acct-box,#community')) return false; // the pay page's own pay buttons and forms
      return WORDS.test((a.textContent || '').replace(/\s+/g, ' ').trim());
    });
  }
  var shown = function (a) { return a.offsetParent !== null || getComputedStyle(a).position === 'fixed'; };
  function pick(list) {
    var vis = list.filter(shown);
    for (var k = 0; k < 2; k++) { var from = k ? list : vis;
      for (var i = 0; i < HOMES.length; i++) for (var j = 0; j < from.length; j++) if (from[j].matches(HOMES[i])) return from[j]; }
    return list[0];
  }
  function fix() {
    if (busy) return; busy = true;
    try {
      var list = candidates(), keep = document.querySelector('[data-contribute-one]');
      if (keep && !shown(keep)) { keep.removeAttribute('data-contribute-one'); keep = null; }
      if (!keep && list.length) {
        // Choose again among every support button (phone and desktop menus differ): show the ones hidden earlier first.
        list.forEach(function (a) { if (a.hasAttribute('data-contribute-hid')) { a.style.removeProperty('display'); a.removeAttribute('data-contribute-hid'); a.removeAttribute('aria-hidden'); } });
        keep = pick(list);
        if (!shown(keep)) keep = add();
      }
      if (!keep) keep = add();
      if (keep.getAttribute('data-contribute-one') === null) keep.setAttribute('data-contribute-one', '');
      if (keep.textContent !== 'Contribute') keep.textContent = 'Contribute';
      if (keep.tagName === 'A' && keep.getAttribute('href') !== PAY) { keep.setAttribute('href', PAY); keep.removeAttribute('target'); }
      if (keep.tagName === 'BUTTON') keep.onclick = function () { location.href = PAY; };
      keep.style.removeProperty('display'); keep.hidden = false;
      if (!keep.hasAttribute('data-contribute-added') && keep.getAttribute('data-contribute-styled') === null) {
        keep.setAttribute('data-contribute-styled', '');
        var st = { background: '#c8102e', color: '#fff', 'border-color': '#c8102e', 'border-radius': '999px', padding: '9px 20px', 'font-weight': '800', 'font-size': '16px', 'line-height': '1', 'letter-spacing': '.02em', 'text-decoration': 'none', 'text-transform': 'none', display: 'inline-block', 'box-shadow': '0 2px 8px rgba(0,0,0,.3)', opacity: '1' };
        for (var k in st) keep.style.setProperty(k, st[k], 'important');
      }
      list.forEach(function (a) { if (a !== keep && a.style.display !== 'none') { a.style.setProperty('display', 'none', 'important'); a.setAttribute('aria-hidden', 'true'); a.setAttribute('data-contribute-hid', ''); } });
    } finally { busy = false; }
  }
  // No support button on the page at all: put one at the top right.
  function add() {
    var a = document.querySelector('a[data-contribute-added]'); if (a) return a;
    a = document.createElement('a'); a.setAttribute('data-contribute-added', '');
    a.href = PAY; a.textContent = 'Contribute';
    a.style.cssText = 'position:fixed;top:10px;right:12px;z-index:2147483000;background:#c8102e;color:#fff;font:700 15px/1 system-ui,sans-serif;padding:10px 16px;border-radius:999px;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.35)';
    document.body.appendChild(a); return a;
  }
  function start() {
    fix();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(fix, 60); }).observe(document.body, { childList: true, subtree: true });
    addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fix, 150); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

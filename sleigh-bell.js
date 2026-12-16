/* Keep the seasonal first-interaction chime and allow an explicit replay. */
(() => {
  'use strict';
  const script = document.currentScript;
  const end = Date.parse(script.dataset.end || '2027-01-02T00:00:00-05:00');
  const mast = document.querySelector('header.mast, #portfolio-head > .mast');
  if (!mast || Date.now() >= end || document.getElementById('sleighBell')) return;
  const portfolio = !!mast.closest('#portfolio-head');
  const onHome = () => portfolio || !!document.getElementById('hero27');
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'sleighBell';
  button.title = 'Play sleigh bells';
  button.setAttribute('aria-label', button.title);
  button.innerHTML = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 40 40" focusable="false"><defs><radialGradient id="brass26" cx=".29" cy=".25" r=".78"><stop stop-color="#fffde0"/><stop offset=".34" stop-color="#ffdc78"/><stop offset=".74" stop-color="#ba741d"/><stop offset="1" stop-color="#ffe394"/></radialGradient></defs><g transform="rotate(18 20 20)"><path d="M16 10V7a4 4 0 018 0v3" stroke="#ffda83" stroke-width="3" fill="none"/><circle cx="20" cy="22" r="14" fill="url(#brass26)" stroke="#ffe59d"/><path d="M6 20q14 4 28 0" fill="none" stroke="#8c571e" stroke-width="2.5"/><path d="M6 19q14 4 28 0" fill="none" stroke="#ffe698" stroke-width="2"/><path d="M13 26q7 5 14 0M20 29v7" stroke="#362716" stroke-width="2" fill="none"/><g fill="#392710"><circle cx="13" cy="26" r="2.2"/><circle cx="27" cy="26" r="2.2"/></g></g></svg>';
  const css = document.createElement('style');
  css.textContent = '#sleighBell{all:unset!important;box-sizing:border-box!important;display:grid!important;place-items:center!important;position:absolute!important;bottom:3px!important;right:clamp(5px,2%,26px)!important;z-index:9!important;width:44px!important;height:44px!important;cursor:pointer!important;border-radius:50%!important;filter:drop-shadow(0 2px 2px #0009)!important}#sleighBell[hidden]{display:none!important}#sleighBell:hover,#sleighBell:focus-visible{background:#102341!important;outline:2px solid #ffe298!important}#sleighBell svg{display:block!important;width:34px!important;height:34px!important}@media(max-width:440px){#sleighBell{right:1px!important;bottom:0!important}#sleighBell svg{width:28px!important;height:28px!important}}';
  document.head.append(css);
  if (getComputedStyle(mast).position === 'static') mast.style.position = 'relative';
  button.hidden = !onHome();
  mast.append(button);
  const sound = new Audio('/snd/sleighbells.mp3');
  sound.preload = 'auto';
  sound.volume = 0.55;
  const key = 'sleigh-front-2026';
  let busy = false;
  function off() {
    document.removeEventListener('click', first, true);
    document.removeEventListener('keydown', first, true);
  }
  async function ring() {
    if (busy || !onHome() || Date.now() >= end) return;
    busy = true;
    try {
      sound.currentTime = 0;
      await sound.play();
      off();
      try { sessionStorage.setItem(key, '1'); } catch (_) {}
      button.title = 'Play sleigh bells';
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && button.animate)
        button.animate([{transform:'rotate(0)'},{transform:'rotate(-20deg)'},{transform:'rotate(15deg)'},{transform:'rotate(0)'}],{duration:400,iterations:3});
    } catch (_) { button.title = 'Play sleigh bells again'; }
    finally { busy = false; }
  }
  function first(e) {
    if (button.contains(e.target) || e.altKey || e.ctrlKey || e.metaKey || (e.type === 'keydown' && (e.repeat || !['Enter',' '].includes(e.key)))) return;
    ring();
  }
  button.addEventListener('click', ring);
  let played = false;
  try { played = sessionStorage.getItem(key) === '1'; } catch (_) {}
  if (!played) {
    document.addEventListener('click', first, true);
    document.addEventListener('keydown', first, true);
  }
  const observer = new MutationObserver(() => { button.hidden = !onHome(); });
  if (!portfolio) observer.observe(document.body,{subtree:true,childList:true});
  function expire() {
    const ms = end - Date.now();
    if (ms > 0) return setTimeout(expire, Math.min(ms, 2147483647));
    off(); observer.disconnect(); sound.pause(); button.remove(); css.remove();
  }
  expire();
})();

/* fpns: no senior stories on the front page (Dec 14, 2026).
   Front page only. The full story list, the calendar and story pages are unchanged; nothing is deleted.
   New stories and events are checked automatically as the page draws them. */
(function(){
 var RX=/\bseniors\b|\bsenior[ -](?:citizens?|cent(?:er|re)s?|services|housing|living|lunch(?:es|eon)?|meals?|programs?|discounts?|expo|fair|trips?|club|exercise|fitness|yoga|bingo|day)\b|\bretirees?\b|\bretirement (?:homes?|communit(?:y|ies)|living)\b|\bmedicare\b|\bolder adults?\b|\baarp\b|\belderly\b|\bassisted living\b|\bnursing homes?\b/i;
 window.FPX=function(s){if(!s)return false;return RX.test([s.title,s.dek,s.slug?String(s.slug).replace(/-/g,' '):''].join(' '))};
 function front(){if(/[?&]story=/.test(location.search))return false;try{return typeof STATE==='undefined'||STATE.view==='front'}catch(e){return true}}
 var SKIP='header,footer,select,form,[role="contentinfo"],#nav,#navToggle,.navbar,.clsbar';
 function run(){
  var on=front(),h=document.querySelectorAll('[data-fpns]');
  if(!on){for(var i=0;i<h.length;i++){h[i].style.removeProperty('display');h[i].removeAttribute('data-fpns')}return}
  var els=document.querySelectorAll('li,a,button,#hero27');
  for(var j=0;j<els.length;j++){var el=els[j];if(el.hasAttribute('data-fpns')||el.closest(SKIP))continue;
   if(el.tagName==='LI'&&el.querySelector('li,ul,ol'))continue;
   if(el.tagName!=='LI'&&el.closest('li'))continue;
   var lk=el.tagName==='A'?el:el.querySelector('a');if(lk&&/^\/info\//.test(lk.getAttribute('href')||''))continue;
   if(RX.test(el.textContent||'')||RX.test(decodeURIComponent((el.getAttribute('data-story')||el.getAttribute('href')||'').replace(/^.*story=/,'')).replace(/-/g,' '))&&/story=|data-story/.test((el.getAttribute('href')||'')+(el.hasAttribute('data-story')?'data-story':''))){
    el.setAttribute('data-fpns','1');el.style.setProperty('display','none','important')}}
  var g=document.querySelectorAll('details,[role="group"]');
  for(var k=0;k<g.length;k++){var d=g[k];if(d.hasAttribute('data-fpns')||d.closest(SKIP)||!d.querySelector('[data-fpns]'))continue;
   var ls=d.querySelectorAll('a,li'),vis=0;for(var m=0;m<ls.length;m++){if(!ls[m].closest('[data-fpns]'))vis++}
   if(!vis){d.setAttribute('data-fpns','1');d.style.setProperty('display','none','important')}}
 }
 var t=0;function soon(){if(t)return;t=setTimeout(function(){t=0;run()},60)}
 function start(){run();new MutationObserver(soon).observe(document.body,{childList:true,subtree:true});addEventListener('popstate',soon)}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

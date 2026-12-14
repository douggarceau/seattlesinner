/* Lights around the masthead (owner's request, Dec 14, 2026): a ring of small bulbs that twinkle around the masthead box.
   The Guitar Doug Report (Seattle) gets white bulbs only: no red on that site. Decorative only; hidden from screen readers. */
(function(){
 if(window.__lt27)return;window.__lt27=1;
 var sea=/guitardougreport|seattlesinner/i.test(location.hostname);
 var COL=sea?['#FFFFFF','#DCE6F5','#FFFFFF','#C9D8EE']:['#E8101B','#FFD400','#FFFFFF','#2A64FF'];
 var css='.lt27{display:block!important;position:absolute!important;left:-9px!important;top:-9px!important;right:-9px!important;bottom:-9px!important;margin:0!important;padding:0!important;border:0!important;background:none!important;pointer-events:none;z-index:3}'+
  '.lt27 lt-b{display:block!important;position:absolute!important;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:var(--c);'+
  'box-shadow:0 0 5px 1px var(--c),0 0 12px 2px var(--g);animation:lt27 2.6s ease-in-out infinite;animation-delay:var(--d)}'+
  '@keyframes lt27{0%,100%{opacity:1}50%{opacity:.3}}'+
  '@media (prefers-reduced-motion:reduce){.lt27 lt-b{animation:none}}'+
  'p.sup27.sup27{margin-bottom:18px!important}@media print{.lt27{display:none}}';
 function glow(c){return c==='#E8101B'?'rgba(232,16,27,.45)':c==='#FFD400'?'rgba(255,212,0,.45)':c==='#2A64FF'?'rgba(42,100,255,.5)':'rgba(255,255,255,.45)'}
 function mast(){return document.querySelector('.wrap > header.mast')||document.querySelector('header.mast')}
 function build(){
  var m=mast();if(!m||!m.offsetWidth)return false;
  if(getComputedStyle(m).position==='static')m.style.position='relative';
  var o=m.querySelector(':scope > .lt27');
  if(!o){o=document.createElement('lt-ring');o.className='lt27';o.setAttribute('aria-hidden','true');m.appendChild(o)}
  var w=m.offsetWidth+18,h=m.offsetHeight+18,key=w+'x'+h;if(o.dataset.wh===key)return true;o.dataset.wh=key;
  var gap=w<520?22:26,nx=Math.max(4,Math.round(w/gap)),ny=Math.max(2,Math.round(h/gap)),p=[],i;
  for(i=0;i<nx;i++)p.push([i*w/nx,0]);
  for(i=0;i<ny;i++)p.push([w,i*h/ny]);
  for(i=0;i<nx;i++)p.push([w-i*w/nx,h]);
  for(i=0;i<ny;i++)p.push([0,h-i*h/ny]);
  o.innerHTML=p.map(function(q,k){var c=COL[k%COL.length];
   return '<lt-b style="left:'+q[0].toFixed(1)+'px;top:'+q[1].toFixed(1)+'px;--c:'+c+';--g:'+glow(c)+';--d:-'+((k*0.41)%2.6).toFixed(2)+'s"></lt-b>'}).join('');
  return true}
 function go(){var s=document.createElement('style');s.id='lt27css';s.textContent=css;document.head.appendChild(s);
  var t;var run=function(){clearTimeout(t);t=setTimeout(build,120)};
  if(!build()){var mo=new MutationObserver(function(){if(build())mo.disconnect()});mo.observe(document.documentElement,{childList:true,subtree:true})}
  addEventListener('resize',run);addEventListener('load',run);
  try{var ro=new ResizeObserver(run);var m=mast();if(m)ro.observe(m);else setTimeout(function(){var n=mast();if(n)ro.observe(n)},1500)}catch(e){}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

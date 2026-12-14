/* imx: owner's requests, Dec 14, 2026. On every page: a small support line at the bottom, a small "Contact the Publisher" link in the upper corner,
   and, where the page has side boxes, one more small box.
   Each side column also gets one box that says only "Advertise your business here" and opens the advertising page (owner, Dec 14, 2026). "Click here" and the box open the site's existing Stripe page through
   /independent-media/, so no link or label names it. Small type only. */
(function(){
 if(window.__imx27)return;window.__imx27=1;
 var h=location.hostname,dg=/douggarceau\.com$/i.test(h),qz=dg&&/^\/quartzsite\//.test(location.pathname),sea=/guitardougreport|seattlesinner/i.test(h);
 // every douggarceau.com page uses the same Stripe forwarding page; Quartzsite keeps its own
 var GO=qz?'/quartzsite/independent-media/':'/independent-media/',MAIL='mailto:publisher@islandnewsmedia.com';
 var F='500 12px/1.5 "Libre Franklin",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; // the sites' label font
 var BOX=sea?'background:linear-gradient(#1d1d21,#121215);border:1px solid rgba(255,255,255,.22);color:#EDEDED!important'
            :'background:linear-gradient(#1B3460,#12284A);border:1px solid rgba(243,233,210,.28);color:#F3E9D2!important';
 var css='#imx27{clear:both;max-width:760px;margin:22px auto 18px;padding:0 16px;text-align:center;font:'+F+';letter-spacing:.02em;color:inherit;opacity:.85}'+
  '#imx27 a,#imc27 a{color:inherit;text-decoration:underline;text-underline-offset:2px}'+
  '#imc27{position:absolute;top:6px;right:10px;margin:0;font:'+F+';color:inherit;opacity:.85;z-index:5}'+
  '.imb27{display:block;box-sizing:border-box;margin:0 0 16px;padding:12px 14px;border-radius:14px;text-decoration:none!important;font:700 18px/1.2 "Playfair Display",Georgia,serif;text-align:center;letter-spacing:.01em;padding:16px 14px;'+BOX+'}'+
  '.imb27:hover{opacity:.92}.sbox.imb27q{font-size:17px;font-weight:700;line-height:1.2;text-align:center}'+
  '@media print{#imx27,#imc27,.imb27,.imb27q{display:none!important}}';
 function link(t){return '<a href="'+GO+'" target="_blank" rel="noopener">'+t+'</a>'}
 function line(){
  if(document.getElementById('imx27'))return;
  var p=document.createElement('p');p.id='imx27';p.innerHTML='Please support the volunteers behind the scenes and independent media. '+link('Click here');
  var f=document.querySelector('footer.site-footer,body>footer,.wrap>footer,[role="contentinfo"]');
  if(f&&f.parentNode)f.parentNode.insertBefore(p,f.nextSibling);else document.body.appendChild(p);
 }
 function contact(){
  var bar=document.querySelector('.clsbar.top');
  if(bar){var w=bar.querySelector('.nav27x');if(!w)return;if(w.querySelector('a[href^="mailto:publisher@"]'))return;
   var a=document.createElement('a');a.className='nx nxc';a.href=MAIL;a.textContent='Contact the Publisher';w.appendChild(a);return}
  if(document.getElementById('imc27'))return;
  var c=document.createElement('p');c.id='imc27';c.innerHTML='<a href="'+MAIL+'">Contact the Publisher</a>';document.body.appendChild(c);
 }
 function box(){
  var have=document.querySelector('.imb27:not(.imadv27),.imb27q:not(.imadv27)');
  if(qz){var sd=document.getElementById('side');if(!sd||!sd.children.length)return;if(have&&have.parentNode===sd)return;if(have)have.remove();
   var q=document.createElement('a');q.className='sbox imb27q';q.href=GO;q.target='_blank';q.rel='noopener';q.textContent='Support local media';sd.appendChild(q);return}
  var ads=document.querySelector('.ads27'),rail=document.querySelector('#rails27 .c.r'),wide=rail&&rail.offsetParent!==null&&rail.getBoundingClientRect().width>0;
  var where=null,before=null;
  if(ads){where=ads.parentNode;before=ads.nextSibling}else if(wide){where=rail;before=rail.firstChild}
  if(!where){if(have)have.remove();return}
  if(have&&have.parentNode===where&&(ads?have.previousSibling===ads:have===rail.firstChild))return;
  if(have)have.remove();
  var b=document.createElement('a');b.className='imb27'+(ads&&ads.classList.contains('ads27m')?' ads27m':'');b.href=GO;b.target='_blank';b.rel='noopener';
  b.textContent='Support local media';where.insertBefore(b,before);
 }
 var AD=qz?'#advertise':(dg?(location.pathname.match(/^\/[^\/]+\//)||['/'])[0]:'/')+'?go=advertise',ADT='Advertise your business here';
 function mk(cls){var a=document.createElement('a');a.className=cls;a.href=AD;if(!qz)a.setAttribute('data-go','advertise');a.textContent=ADT;return a}
 function adbox(){
  if(qz){var sd=document.getElementById('side');if(!sd||!sd.children.length)return;var x=sd.querySelector('.imadv27');
   if(x&&x===sd.firstElementChild)return;if(x)x.remove();sd.insertBefore(mk('sbox imb27q imadv27'),sd.firstChild);return}
  var l=document.querySelector('#rails27 .c.l');
  if(l){var y=l.querySelector(':scope>.imadv27');if(!(y&&y===l.firstElementChild)){if(y)y.remove();l.insertBefore(mk('imb27 imadv27'),l.firstChild)}}
  var sup=document.querySelector('.imb27:not(.imadv27)'),host=sup?sup.parentNode:document.querySelector('#rails27 .c.r');if(!host)return;
  var z=host.querySelector(':scope>.imadv27');if(z&&(sup?z.previousSibling===sup:z===host.firstElementChild))return;if(z)z.remove();
  host.insertBefore(mk('imb27 imadv27'+(sup&&sup.classList.contains('ads27m')?' ads27m':'')),sup?sup.nextSibling:host.firstChild);
 }
 function run(){try{line()}catch(e){}try{contact()}catch(e){}if(document.documentElement.hasAttribute('data-edition'))return;try{box()}catch(e){}try{adbox()}catch(e){}}
 function go(){var s=document.createElement('style');s.id='imx27css';s.textContent=css;document.head.appendChild(s);run();
  var t;try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,200)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  addEventListener('resize',function(){clearTimeout(t);t=setTimeout(run,200)})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

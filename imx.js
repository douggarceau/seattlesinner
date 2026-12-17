/* Seattle support and contact links. */
(function(){
 if(window.__imx27)return;window.__imx27=1;
 var GO='/independent-media/',MAIL='mailto:webmaster@seattlesinner.com';
 var F='500 12px/1.5 "Libre Franklin",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
 var css='#imx27{clear:both;max-width:760px;margin:22px auto 18px;padding:0 16px;text-align:center;font:'+F+';letter-spacing:.02em;color:inherit;opacity:.85}'+
  '#imx27 a,#imc27 a{color:inherit;text-decoration:underline;text-underline-offset:2px}'+
  '#imc27{position:absolute;top:6px;right:10px;margin:0;font:'+F+';color:inherit;opacity:.85;z-index:5}'+
  '@media print{#imx27,#imc27{display:none!important}}';
 function link(t){return '<a href="'+GO+'" target="_blank" rel="noopener">'+t+'</a>'}
 function line(){
  if(/^\/(?:support(?:\.html)?|independent-media(?:\/index\.html)?)\/?$/i.test(location.pathname)||document.getElementById('imx27'))return;
  var p=document.createElement('p');p.id='imx27';p.innerHTML='Please support the volunteers behind the scenes and independent media. '+link('Click here');
  var f=document.querySelector('footer.site-footer,body>footer,.wrap>footer,[role="contentinfo"]');
  if(f&&f.parentNode)f.parentNode.insertBefore(p,f.nextSibling);else document.body.appendChild(p);
 }
 function contact(){
  var bar=document.querySelector('.clsbar.top');
  if(bar){var w=bar.querySelector('.nav27x');if(!w)return;if(w.querySelector('button.nxc[aria-haspopup="dialog"],a[href^="mailto:webmaster@seattlesinner.com"]'))return;
   var a=document.createElement('a');a.className='nx nxc';a.href=MAIL;a.textContent='Contact';w.appendChild(a);return}
  if(document.getElementById('imc27'))return;
  var c=document.createElement('p');c.id='imc27';c.innerHTML='<a href="'+MAIL+'">Contact</a>';document.body.appendChild(c);
 }
 function run(){try{line()}catch(e){}try{contact()}catch(e){}}
 function go(){var s=document.createElement('style');s.id='imx27css';s.textContent=css;document.head.appendChild(s);run();
  var t;try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,200)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  addEventListener('resize',function(){clearTimeout(t);t=setTimeout(run,200)})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

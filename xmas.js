/* Christmas decorations: evergreen garland with gold bows and colored lights around the masthead,
   a strand of lights over the lead story and a few fir sprigs with ornaments. Bulbs blink on and off (owner's request). Decorative only:
   aria-hidden, no clicks, no layout change. Everything stops showing on its own at the end date
   (data-end on the script tag, default Jan 2, 2027, 12:00 a.m. Eastern). data-nored drops red bulbs. */
(function(){
var me=document.currentScript;
var END=(me&&me.dataset.end)||'2027-01-02T00:00:00-05:00';
if(!(Date.now()<Date.parse(END)))return;
var NORED=!!(me&&me.hasAttribute('data-nored'));
var BULBS=NORED?['#FFC34D','#3FD98A','#5AB0FF','#FFF0C8','#E8B4FF']:['#FF4D4D','#FFC34D','#3FD98A','#5AB0FF','#FFF0C8'];
var STILL=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var NS='http://www.w3.org/2000/svg';

var css='.xm-o{position:absolute;pointer-events:none;z-index:3;overflow:visible}'+
'.xm-o svg{display:block;overflow:visible}'+
'.xm-b{animation:xmbl calc(var(--d,3s)*.45) steps(1,end) var(--dl,0s) infinite}'+
'@keyframes xmbl{0%{opacity:1}55%{opacity:.14}}'+
'@media(prefers-reduced-motion:reduce){.xm-b{animation:none}}'+
'@media print{.xm-o{display:none!important}}';

function rnd(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
function f1(n){return Math.round(n*10)/10}

/* points along a curve given by fn(t), t in [0,1], about every `step` px */
function sample(fn,step){var pts=[],p=fn(0),len=0,last=p,i;for(i=1;i<=200;i++){var q=fn(i/200);len+=Math.hypot(q[0]-last[0],q[1]-last[1]);last=q}
 var n=Math.max(2,Math.ceil(len/step));for(i=0;i<=n;i++)pts.push(fn(i/n));return pts}
function normals(pts){return pts.map(function(p,i){var a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l,dx/l,dy/l]})}

/* evergreen garland: layered fir needles, a few pine cones and gold glints along a curve */
function garland(g,pts,r,R){
 var greens=['#0B3320','#124A2C','#1B5E37','#2A7445','#3C8A55'],d=greens.map(function(){return''});
 pts.forEach(function(p){for(var k=0;k<7;k++){var ang=R()*Math.PI*2,len=r*(.55+R()*.6),ox=(R()-.5)*r*.5,oy=(R()-.5)*r*.5,
  x=p[0]+ox,y=p[1]+oy,ci=Math.min(4,Math.floor(R()*5));d[ci]+='M'+f1(x)+' '+f1(y)+'l'+f1(Math.cos(ang)*len)+' '+f1(Math.sin(ang)*len)}});
 d.forEach(function(s,i){g.appendChild(el('path',{d:s,stroke:greens[i],'stroke-width':i<2?2.1:1.5,'stroke-linecap':'round',fill:'none'}))});
 var gl='';pts.forEach(function(p,i){if(R()<.18)gl+='M'+f1(p[0]+(R()-.5)*r)+' '+f1(p[1]+(R()-.5)*r)+'h.1'});
 g.appendChild(el('path',{d:gl,stroke:'#E9C873','stroke-width':2.2,'stroke-linecap':'round',opacity:.85}));
 pts.forEach(function(p,i){if(i%23===11){var c=el('ellipse',{cx:f1(p[0]),cy:f1(p[1]+r*.25),rx:2.6,ry:4,fill:'#6B4423',stroke:'#3E2614','stroke-width':.8,transform:'rotate('+Math.round(R()*80-40)+' '+f1(p[0])+' '+f1(p[1]+r*.25)+')'});g.appendChild(c)}});
}
/* a wire with hanging glass bulbs; returns nothing */
function lights(g,pts,every,R,uid){
 var d='M'+pts.map(function(p){return f1(p[0])+' '+f1(p[1])}).join('L');
 g.appendChild(el('path',{d:d,stroke:'#16291C',fill:'none','stroke-width':1.3,opacity:.9}));
 var acc=0,ci=Math.floor(R()*BULBS.length);
 for(var i=1;i<pts.length;i++){acc+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(acc<every)continue;acc=0;
  var p=pts[i],col=BULBS[ci++%BULBS.length],rot=Math.round((R()-.5)*40);
  var b=el('g',{transform:'translate('+f1(p[0])+' '+f1(p[1])+') rotate('+rot+')'});
  b.appendChild(el('rect',{x:-1.9,y:0,width:3.8,height:3.6,rx:.8,fill:'#1C3324'}));
  var bulb=el('g',{'class':'xm-b',style:'--d:'+(2.2+R()*2.6).toFixed(2)+'s;--dl:-'+(R()*4).toFixed(2)+'s;filter:drop-shadow(0 0 3px '+col+') drop-shadow(0 0 7px '+col+'aa)'});
  bulb.appendChild(el('path',{d:'M-2.9 3.4C-3.6 7.4-2.2 11.6 0 12.6 2.2 11.6 3.6 7.4 2.9 3.4Z',fill:col}));
  bulb.appendChild(el('path',{d:'M-1.3 5C-1.6 7.2-1 9.3 0 10',stroke:'#fff',opacity:.55,'stroke-width':.8,fill:'none','stroke-linecap':'round'}));
  b.appendChild(bulb);g.appendChild(b)}
}
function bow(g,x,y,s){var b=el('g',{transform:'translate('+f1(x)+' '+f1(y)+') scale('+s+')'});
 var gold='url(#xmgold)';
 b.appendChild(el('path',{d:'M-1 2C-4 9-6 16-9 23L-5 21-3 25C-1 17 0 9 1 3Z',fill:gold,stroke:'#8A6420','stroke-width':.5}));
 b.appendChild(el('path',{d:'M1 2C4 9 6 16 9 23L5 21 3 25C1 17 0 9-1 3Z',fill:gold,stroke:'#8A6420','stroke-width':.5}));
 b.appendChild(el('path',{d:'M-2 0C-8-9-17-8-16-1-15 5-7 4-2 1Z',fill:gold,stroke:'#8A6420','stroke-width':.6}));
 b.appendChild(el('path',{d:'M2 0C8-9 17-8 16-1 15 5 7 4 2 1Z',fill:gold,stroke:'#8A6420','stroke-width':.6}));
 b.appendChild(el('path',{d:'M-13-2C-10-5-6-4-3 0M13-2C10-5 6-4 3 0',stroke:'#FFF3C4','stroke-width':.8,fill:'none',opacity:.7}));
 b.appendChild(el('ellipse',{cx:0,cy:.5,rx:3.4,ry:3,fill:gold,stroke:'#8A6420','stroke-width':.6}));
 g.appendChild(b)}
function bauble(g,x,y,len,col,s){s=s||1;
 g.appendChild(el('path',{d:'M'+f1(x)+' '+f1(y)+'v'+f1(len),stroke:'#D9B45A','stroke-width':.9}));
 var b=el('g',{transform:'translate('+f1(x)+' '+f1(y+len)+') scale('+s+')'});
 b.appendChild(el('rect',{x:-2.6,y:-1,width:5.2,height:4,rx:1,fill:'url(#xmgold)'}));
 b.appendChild(el('circle',{cx:0,cy:10,r:8,fill:col}));
 b.appendChild(el('circle',{cx:0,cy:10,r:8,fill:'url(#xmshine)'}));
 b.appendChild(el('path',{d:'M-7.6 8.6Q0 12.4 7.6 8.6',stroke:'#E9C873','stroke-width':1.1,fill:'none',opacity:.9}));
 g.appendChild(b)}
function defs(svg){var d=el('defs',{});
 var lg=el('linearGradient',{id:'xmgold',x1:0,y1:0,x2:0,y2:1});[['0','#FFE9A8'],['.45','#D9A93F'],['1','#8A6420']].forEach(function(s){lg.appendChild(el('stop',{offset:s[0],'stop-color':s[1]}))});d.appendChild(lg);
 var rg=el('radialGradient',{id:'xmshine',cx:.35,cy:.3,r:.75});[['0','#fff','.75'],['.35','#fff','.08'],['1','#000','.35']].forEach(function(s){rg.appendChild(el('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]}))});d.appendChild(rg);
 svg.appendChild(d)}

function overlay(host,key,pad,w,h){
 if(getComputedStyle(host).position==='static')host.style.position='relative';
 var o=host.querySelector(':scope>.xm-o[data-k="'+key+'"]');if(o)o.remove();
 o=document.createElement('div');o.className='xm-o';o.dataset.k=key;o.setAttribute('aria-hidden','true');
 o.style.cssText='display:block!important;position:absolute!important;visibility:visible!important;opacity:1!important;margin:0!important;padding:0!important;border:0!important;background:none!important;left:'+(-pad)+'px!important;top:'+(-pad)+'px!important;width:'+(w+2*pad)+'px!important;height:'+(h+2*pad)+'px!important';
 var svg=el('svg',{width:w+2*pad,height:h+2*pad,viewBox:'0 0 '+(w+2*pad)+' '+(h+2*pad),focusable:'false',style:'display:block!important;visibility:visible!important;opacity:1!important;width:'+(w+2*pad)+'px!important;height:'+(h+2*pad)+'px!important;max-width:none!important;position:static!important;fill:initial'});defs(svg);
 o.appendChild(svg);host.appendChild(o);return svg}

/* masthead: garland across the top and down both sides, gold bows, colored lights all the way round */
function mast(m){var W=m.offsetWidth,H=m.offsetHeight;if(W<200||H<60)return;
 var P=22,R=rnd(1225+W),svg=overlay(m,'mast',P,W,H),g=el('g',{});svg.appendChild(g);
 var x0=P,x1=P+W,y0=P,small=W<560,r=small?7:9,sag=small?5:8,nS=W>700?4:2;
 var top=function(t){var x=x0+t*(x1-x0),u=(t*nS)%1;return[x,y0+2+sag*Math.sin(Math.PI*u)]};
 var drop=Math.min(H*.62,small?70:130);
 var left=function(t){return[x0+2+Math.sin(t*Math.PI)*3,y0+t*drop]},right=function(t){return[x1-2-Math.sin(t*Math.PI)*3,y0+t*drop]};
 /* lights first so the garland sits over the wire */
 var wv=function(base,amp,per){return function(t){var p=base(t);return p}};
 var tl=sample(top,3),nl=normals(tl),k=0;
 var wire=tl.map(function(p,i){var n=nl[i],o=Math.sin(i*3/26)*r*.55;return[p[0]+n[0]*o,p[1]+n[1]*o+1]});
 lights(g,wire,small?22:28,R);
 var bottom=function(t){var x=x0+t*(x1-x0),u=(t*(nS*2))%1;return[x,y0+H+1+(small?4:6)*Math.sin(Math.PI*u)]};
 lights(g,sample(bottom,3),small?22:27,R);
 var sideL=sample(function(t){return[x0-1,y0+drop+t*(H-drop)]},3),sideR=sample(function(t){return[x1+1,y0+drop+t*(H-drop)]},3);
 lights(g,sideL,small?20:24,R);lights(g,sideR,small?20:24,R);
 [left,right].forEach(function(fn){var s=sample(fn,3),n=normals(s);lights(g,s.map(function(p,i){var o=Math.sin(i*3/22)*r*.55;return[p[0]+n[i][0]*o,p[1]+n[i][1]*o]}),small?20:24,R)});
 garland(g,tl,r,R);garland(g,sample(left,3),r*.9,R);garland(g,sample(right,3),r*.9,R);
 /* baubles hang from the ends of the side drops, bows at the corners, swag points and center */
 bauble(g,x0+3,y0+drop-2,small?8:14,NORED?'#1E6B45':'#7E1426',small?.8:1);
 bauble(g,x1-3,y0+drop-2,small?8:14,'#1E6B45',small?.8:1);
 var bs=small?.62:.85;bow(g,x0+4,y0+1,bs);bow(g,x1-4,y0+1,bs);
 for(var i=1;i<nS;i++)bow(g,x0+(x1-x0)*i/nS,y0+2,bs*(i===nS/2?1.08:.8));
}
/* lead story: a draped strand of lights and a fir sprig in the corner */
function lead(h){var W=h.offsetWidth,H=h.offsetHeight;if(W<200)return;
 var P=20,R=rnd(77+W),svg=overlay(h,'lead',P,W,H),g=el('g',{});svg.appendChild(g);
 var n=W>700?3:2,x0=P+14,x1=P+W-14,y=P+1;
 var fn=function(t){var u=(t*n)%1;return[x0+t*(x1-x0),y+(W>700?16:11)*Math.sin(Math.PI*u)]};
 lights(g,sample(fn,3),W>700?30:24,R);
 for(var i=0;i<=n;i++){var x=x0+(x1-x0)*i/n;g.appendChild(el('circle',{cx:f1(x),cy:y,r:2.4,fill:'url(#xmgold)'}))}
 sprig(g,P+W-10,P+8,R,W>700?1:.8,false);
}
function flatSprig(g,x,y,R,s,flip){var sg=el('g',{transform:'translate('+f1(x)+' '+f1(y)+') scale('+(flip?-s:s)+' '+s+')'});
 garland(sg,sample(function(t){return[-t*64,Math.sin(t*Math.PI)*-2]},3),7,R);
 garland(sg,sample(function(t){return[-8-t*26,-t*7]},3),5.5,R);
 [[-2,-1,2.6],[2,1,2.3],[-1,2.8,2.1]].forEach(function(c,i){sg.appendChild(el('circle',{cx:c[0],cy:c[1],r:c[2],fill:NORED?['#E9C873','#D9A93F','#F3D98B'][i]:['#9E1B2E','#B2223A','#8C1526'][i]}))});
 g.appendChild(sg)}
function sprig(g,x,y,R,s,flip){var sg=el('g',{transform:'translate('+f1(x)+' '+f1(y)+') scale('+(flip?-s:s)+' '+s+')'});
 var pts=sample(function(t){return[-t*46,t*8-Math.sin(t*Math.PI)*6]},3);garland(sg,pts,7,R);
 var pts2=sample(function(t){return[-t*10,t*30]},3);garland(sg,pts2,6,R);
 sg.appendChild(el('circle',{cx:-3,cy:3,r:2.6,fill:NORED?'#E9C873':'#9E1B2E'}));sg.appendChild(el('circle',{cx:1,cy:5,r:2.3,fill:NORED?'#E9C873':'#B2223A'}));sg.appendChild(el('circle',{cx:-1,cy:7.4,r:2.1,fill:NORED?'#D9A93F':'#8C1526'}));
 g.appendChild(sg);bauble(g,x-(flip?-1:1)*12*s,y+2,10*s,NORED?'#1E5AA8':'#7E1426',.75*s)}
/* a sprig on the corner of a few section boxes */
function corner(box,i){var W=box.offsetWidth,H=box.offsetHeight;if(W<160)return;
 var P=16,R=rnd(31+i*7),svg=overlay(box,'sprig',P,W,H),g=el('g',{});svg.appendChild(g);
 if(i%2)flatSprig(g,P+W-16,P+10,R,.9,false);else flatSprig(g,P+16,P+10,R,.9,true)}

function run(){
 if(!document.getElementById('xmcss')){var st=document.createElement('style');st.id='xmcss';st.textContent=css;document.head.appendChild(st)}
 var m=document.querySelector('header.mast');if(m)mast(m);
 var h=document.getElementById('hero27');if(h)lead(h);
 var main=document.getElementById('main27')||document.querySelector('main');
 [].forEach.call(document.querySelectorAll('.xm-o[data-k=sprig]'),function(o){o.remove()});
 if(main){var boxes=[].slice.call(main.querySelectorAll('.box')).filter(function(b){return b.id!=='hero27'&&b.offsetWidth>400&&!b.parentElement.closest('.box')});
  [boxes[0],boxes[2]].forEach(function(b,i){if(b)corner(b,i)})}
}
var t,lastSig='';
function sig(){var a=[],q=['header.mast','#hero27'];q.forEach(function(s){var e=document.querySelector(s);a.push(e?e.offsetWidth+'x'+e.offsetHeight+(e.querySelector(':scope>.xm-o')?'y':'n'):'-')});return a.join('|')}
function soon(){clearTimeout(t);t=setTimeout(function(){if(Date.now()>=Date.parse(END)){[].forEach.call(document.querySelectorAll('.xm-o'),function(o){o.remove()});return}var s=sig();if(s!==lastSig){run();lastSig=sig()}},250)}
function go(){run();lastSig=sig();try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(_){}addEventListener('resize',soon);setTimeout(soon,1500);setTimeout(soon,4000)}
/* sleigh bells: three shakes on the visitor's first click or key press, once per visit */
(function(){var KEY='xmbells',src;try{if(sessionStorage.getItem(KEY))return}catch(_){}
 try{src=new URL('snd/sleighbells.mp3',(me&&me.src)||location.href).href}catch(_){src='snd/sleighbells.mp3'}
 var a=new Audio();a.preload='auto';a.src=src;a.volume=.55;
 var evs=['pointerdown','keydown'];
 function ring(){evs.forEach(function(e){removeEventListener(e,ring,true)});if(Date.now()>=Date.parse(END))return;
  try{sessionStorage.setItem(KEY,'1')}catch(_){}try{var p=a.play();if(p&&p.catch)p.catch(function(){})}catch(_){}}
 evs.forEach(function(e){addEventListener(e,ring,true)});
})();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

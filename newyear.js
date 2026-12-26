/* New Year's decorations (owner, Dec 25, 2026: "add new years eve decorations"): fireworks on both sides of the masthead,
   a string of gold and silver stars along its top edge, and a gold Happy New Year line under it. Decorative: no clicks, and
   nothing covers the name, the menu or a story. Not shown on Crime Watch (that page has no masthead). No red.
   Turns itself off at the end date (data-end on the script tag). Readers who ask for less motion get a still version. */
(function(){
'use strict';
var me=document.currentScript,END=Date.parse((me&&me.dataset.end)||'2027-01-03T00:00:00-08:00');
if(!(Date.now()<END))return;
var STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
var COL=['#FFD66B','#FFF3D0','#8EC5FF','#C9A8FF','#7FE3C0','#FFFFFF'],box,cv,cx,str,msg,W=0,H=0,X=0,sig='',B=[],next=0,on=false,last=0;
var st=document.createElement('style');
st.textContent='#ny27{position:absolute;pointer-events:none;z-index:3;left:0;top:0}#ny27 canvas,#ny27 svg{position:absolute;left:0;top:0;display:block;overflow:visible}'+
'#ny27 .nym{position:absolute;left:0;right:0;text-align:center;white-space:nowrap;font:900 21px/1 "Playfair Display",Georgia,serif;letter-spacing:.06em;color:#FFD66B;text-shadow:0 0 12px rgba(255,214,107,.35)}'+
'#ny27 .nyt{animation:nyt 2.8s ease-in-out var(--d,0s) infinite}@keyframes nyt{50%{opacity:.45}}'+
'@media(max-width:760px){#ny27 .nym{font-size:18px}}@media(prefers-reduced-motion:reduce){#ny27 .nyt{animation:none}}@media print{#ny27{display:none}}';
document.head.appendChild(st);
function star(x,y,r){var p='';for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;p+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return p+'Z'}
function strand(w){var n=Math.max(3,Math.round(w/150)),s=w/n,d='M0 0',o='',phone=w<500,k=0;
 for(var i=0;i<n;i++){d+='Q'+((i+.5)*s).toFixed(1)+' 12 '+((i+1)*s).toFixed(1)+' 0';
  [.2,.5,.8].forEach(function(t){var x=(i+t)*s,y=2*t*(1-t)*12,l=[4,8,4][k%3],c=k%2?'#E6ECF5':'#FFD66B',r=phone?4.5:6.5;
   o+='<g class="nyt" style="--d:'+(-(k*.7)%2.8).toFixed(1)+'s"><path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'v'+l+'" stroke="#C9B277" stroke-width="1"/><path d="'+star(x,y+l+r,r)+'" fill="'+c+'"/></g>';k++})}
 return '<svg width="'+w+'" height="50"><path d="'+d+'" fill="none" stroke="#C9B277" stroke-width="1.4"/>'+o+'</svg>'}
function burst(x,y,r){var n=26,p=[],c=COL[Math.floor(Math.random()*COL.length)],c2=COL[Math.floor(Math.random()*COL.length)];for(var i=0;i<n;i++){var a=i/n*Math.PI*2+Math.random()*.12;p.push([Math.cos(a),Math.sin(a),i%2?1:.62,i%2?c:c2])}return{x:x,y:y,r:r,p:p,t:0}}
/* fireworks stay clear of the name: in the empty space beside the masthead on wide screens, else in its side margins */
function spot(left){var wide=X>=200,room=wide?X:W*.155,r=wide?Math.min(room*.42,58+Math.random()*34):Math.min(room*.47,58),x=r+4+Math.random()*Math.max(0,room-2*r-8);
 if(!wide)x+=X;return burst(left?x:W+2*X-x,wide?r+Math.random()*Math.max(0,H-2*r):H*.4+Math.random()*H*.3,r)}
function draw(b){var k=Math.min(1,b.t/1.9),e=1-Math.pow(1-k,3),f=k<.45?1:1-(k-.45)/.55;cx.lineCap='round';
 b.p.forEach(function(q){var r=b.r*e*q[2],r0=Math.max(0,r-b.r*.26*(1-k*.5)),g=9*k*k,x=b.x+q[0]*r,y=b.y+q[1]*r+g;cx.globalAlpha=.85*f;cx.strokeStyle=q[3];cx.lineWidth=1.5;cx.beginPath();cx.moveTo(b.x+q[0]*r0,b.y+q[1]*r0+g*.6);cx.lineTo(x,y);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,1.3,0,7);cx.fill()});cx.globalAlpha=1}
function place(){
 var m=document.querySelector('header.mast'),v=m&&m.getBoundingClientRect(),n=document.getElementById('nav');
 if(Date.now()>=END){if(box)box.remove();on=false;clearInterval(iv);return}
 if(!v||v.width<200||v.height<60){if(box)box.style.display='none';on=false;return}
 var L=v.left,T=v.top,ww=v.width,b=v.bottom;
 if(!box){box=document.createElement('div');box.id='ny27';box.setAttribute('aria-hidden','true');cv=document.createElement('canvas');str=document.createElement('div');msg=document.createElement('div');msg.className='nym';msg.textContent='Happy New Year 2027';box.appendChild(cv);box.appendChild(str);box.appendChild(msg);document.body.appendChild(box);cx=cv.getContext('2d')}
 box.style.display='';on=true;
 var gap=n?n.getBoundingClientRect().top-b:0,s=[L,T+scrollY,ww,b-T,gap].map(Math.round).join();if(s===sig)return;sig=s;
 W=Math.round(ww);H=Math.round(b-T);X=Math.max(0,Math.round(L));var dpr=Math.min(2,devicePixelRatio||1);
 box.style.width=W+'px';box.style.height=H+'px';box.style.transform='translate('+Math.round(L+scrollX)+'px,'+Math.round(T+scrollY)+'px)';
 cv.width=(W+2*X)*dpr;cv.height=H*dpr;cv.style.width=(W+2*X)+'px';cv.style.left=-X+'px';cv.style.height=H+'px';cx.setTransform(dpr,0,0,dpr,0,0);
 str.innerHTML=strand(W);msg.style.display=gap>=26?'':'none';msg.style.top=Math.round(H+gap/2-10)+'px';
 if(STILL){B=[spot(true),spot(false)];B.forEach(function(q){q.t=.8;draw(q)})}}
function tick(now){var dt=Math.min(.05,(now-last)/1e3);last=now;
 if(on&&cx&&!document.hidden){var r=box.getBoundingClientRect();if(r.bottom>0){cx.clearRect(0,0,W+2*X,H);if(now>next){B.push(spot(Math.random()<.5));next=now+700+Math.random()*1300}B=B.filter(function(b){b.t+=dt;if(b.t>1.9)return false;draw(b);return true})}}
 if(Date.now()<END)requestAnimationFrame(tick)}
var iv;function start(){place();iv=setInterval(place,400);addEventListener('resize',place);if(!STILL)requestAnimationFrame(tick)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* New Year's decorations (owner, Dec 25, 2026: "add new years eve decorations"; "really colorful fireworks that are realistic,
   intricate and vary in size"). Rockets climb and burst into fifteen kinds of shell, tiny to very large, with 3D spread, drag,
   gravity, spark trails and color changes. Two skies: the empty space on both sides of the page on wide screens, and inside the
   masthead behind the letters. Also a string of silver stars and a Happy New Year line. Decorative: no clicks; nothing
   covers the name, the menu or a story. Not on Crime Watch (no masthead there). Full color (owner, Dec 30, 2026: "make the fireworks in color"), with no red: pinks, oranges and golds instead. The stars and the line of type stay silver.
   Turns itself off at the end date (data-end on the script tag). Readers who ask for less motion get a still picture. */
(function(){
'use strict';
var me=document.currentScript,END=Date.parse((me&&me.dataset.end)||'2027-01-03T00:00:00-08:00');
if(!(Date.now()<END))return;
var STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),R=Math.random,TAU=Math.PI*2;
var box,str,msg,side,mast,sig='',last=0,iv,small=false;
var st=document.createElement('style');
st.textContent='#ny27{position:absolute;pointer-events:none;z-index:3;left:0;top:0}#ny27 svg{position:absolute;left:0;top:0;display:block;overflow:visible}'+
'#ny27 .nym{position:absolute;left:0;right:0;text-align:center;white-space:nowrap;font:900 21px/1 "Playfair Display",Georgia,serif;letter-spacing:.06em;color:#C4C4C4;text-shadow:0 0 12px rgba(196,196,196,.35)}'+
'#ny27 .nyt{animation:nyt 2.8s ease-in-out var(--d,0s) infinite}@keyframes nyt{50%{opacity:.45}}'+
'#nySide{position:absolute;left:0;top:0;pointer-events:none;z-index:0}#nyMast{opacity:.85;position:absolute;left:0;top:0;pointer-events:none;z-index:0}header.mast>*:not(#nyMast){position:relative;z-index:1}'+
'@media(max-width:759px){#ny27 .nym{font-size:18px}#nySide~* #nav,#nySide~#nav{background-color:rgba(7,7,7,.3)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}}@media(prefers-reduced-motion:reduce){#ny27 .nyt{animation:none}}@media print{#ny27,#nySide,#nyMast{display:none}}';
document.head.appendChild(st);

/* ---- the string of stars ---- */
function star(x,y,r){var p='';for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;p+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return p+'Z'}
function strand(w){var n=Math.max(3,Math.round(w/150)),s=w/n,d='M0 0',o='',phone=w<500,k=0;
 for(var i=0;i<n;i++){d+='Q'+((i+.5)*s).toFixed(1)+' 12 '+((i+1)*s).toFixed(1)+' 0';
  [.2,.5,.8].forEach(function(t){var x=(i+t)*s,y=2*t*(1-t)*12,l=[4,8,4][k%3],c=k%2?'#EBEBEB':'#C4C4C4',r=phone?4.5:6.5;
   o+='<g class="nyt" style="--d:'+(-(k*.7)%2.8).toFixed(1)+'s"><path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'v'+l+'" stroke="#C4C4C4" stroke-width="1"/><path d="'+star(x,y+l+r,r)+'" fill="'+c+'"/></g>';k++})}
 return '<svg width="'+w+'" height="50"><path d="'+d+'" fill="none" stroke="#C4C4C4" stroke-width="1.4"/>'+o+'</svg>'}

/* ---- fireworks ---- */
/* hue sets that look good together; none are red */
var SETS=[[205,48],[285,175],[325,190],[140,300],[28,195],[265,320],[185,310],[48,275],[95,200],[310,150],[220,30],[170,325],[130,48],[255,165]],GOLD=43;
var KINDS=['peony','peony','dahlia','chrys','chrys','kamuro','willow','palm','horse','cross','cross','saturn','pistil','pistil','spider','crackle','strobe','leaves','half','half'];
function pick(a){return a[Math.floor(R()*a.length)]}
function Sky(cv){this.cv=cv;this.cx=cv.getContext('2d');this.w=this.h=0;this.P=[];this.Q=[];this.next=0;this.zones=[]}
Sky.prototype.size=function(w,h,zones,max){var d=Math.min(2,devicePixelRatio||1);this.w=w;this.h=h;this.zones=zones;this.max=max;this.cv.width=w*d;this.cv.height=h*d;this.cv.style.width=w+'px';this.cv.style.height=h+'px';this.cx.setTransform(d,0,0,d,0,0);this.P=[];this.Q=[];
 this.cx.beginPath();for(var i=0;i<zones.length;i++)this.cx.rect(zones[i][0],0,zones[i][1],h);this.cx.clip()};
/* one glowing star: position, speed, hue, seconds to live, width, extras */
Sky.prototype.add=function(x,y,vx,vy,hue,life,wd,o){if(this.P.length>(small?1100:4500))return;var p={x:x,y:y,vx:vx,vy:vy,h:hue,L:life,t:0,w:wd,k:1.9,g:42,s:90,z:1};for(var i in o)p[i]=o[i];this.P.push(p)};
Sky.prototype.launch=function(zi){var z=this.zones[zi==null?Math.floor(R()*this.zones.length):zi];if(!z)return;
 /* mostly small and medium, now and then a giant */
 var q=R(),r=this.max*(q<.35?.16+R()*.16:q<.8?.34+R()*.26:.68+R()*.32);r=Math.max(15,r);
 var x=z[0]+z[1]*(.12+R()*.76),up=1-Math.min(1,r/this.max),y=Math.min(this.h*.74,Math.max(r*.72,this.h*(.16+up*.34+(R()-.5)*.22))),d=this.h-y,T=.75+R()*.45+d/900;
 this.Q.push({x0:x+(R()-.5)*z[1]*.16,x:x,y:y,T:T,t:0,r:r,px:0,py:0,wob:R()*TAU,amp:1+R()*1.5})};
/* Each shell follows its trade definition (Wikipedia "Fireworks"; PBS; Finale 3D and Epic Fireworks glossaries), checked Dec 25, 2026:
   peony = many small stars, no tail, short travel; dahlia = few large stars, no tail, long travel; chrysanthemum = stars with a
   visible spark trail; willow = long-burning gold in a soft dome; kamuro / brocade crown = dense gold glitter that droops at the end;
   palm = a few thick comets; horsetail = a small break that falls as a tail; crossette = comets that each split four ways in a cross;
   saturn = a ring around a ball; pistil = a ball inside a ball; spider = fast, straight, fine silver; strobe = blinking stars;
   falling leaves = few glowing stars that sway down; crackle = stars that end in popping sparks. */
Sky.prototype.burst=function(x,y,r,kind){var S=pick(SETS),a=S[0],b=S[1],self=this,sz=r/100,k,n;kind=kind||pick(KINDS);if(R()<.5){k=a;a=b;b=k}
 if((r<34||this.calm)&&/palm|willow|horse|kamuro|leaves|spider/.test(kind))kind=pick(['peony','pistil','half','saturn','dahlia','chrys']);
 var wd=Math.max(.8,Math.min(1.8,.75+sz*.75)),lf=.75+Math.sqrt(sz)*.75,turn=R()*TAU;
 this.P.push({flash:1,x:x,y:y,r:r*.55,h:/willow|kamuro|palm|horse/.test(kind)?GOLD:a,t:0,L:.2});
 function ball(n,rad,k,fn){n=Math.round(n);for(var i=0;i<n;i++){var u=1-2*(i+.5)/n,f=i*2.39996+turn,c=Math.sqrt(1-u*u),dx=Math.cos(f)*c,dz=Math.sin(f)*c,j=(.95+R()*.1)*rad*k;fn(dx*j,u*j,.6+.4*(dz+1)/2,i,k)}}
 function shell(n,rad,k,hue,life,w,o){ball(n,rad,k,function(vx,vy,z){var p={k:k,z:z};for(var q in o)p[q]=o[q];self.add(x,y,vx,vy,hue,life*(.92+R()*.16),w,p)})}
 n=Math.min(small?85:200,30+r*1.3);
 if(kind==='peony')shell(n,r*.9,2.5,a,lf,wd,{h2:R()<.6?b:a});
 else if(kind==='dahlia')shell(18+r*.16,r*1.12,1.9,a,lf*1.25,wd*2.1,{h2:R()<.4?b:a});
 else if(kind==='chrys')shell(n*.62,r,1.9,a,lf*1.25,wd,{em:r>45?22:9,eh:R()<.6?GOLD:a,h2:R()<.6?b:a});
 else if(kind==='willow')shell(n*.42,r*.95,1.35,GOLD,lf*2.1,wd*.9,{g:60,em:34,el:1.5,eh:GOLD-4,s:80,tw:.2});
 else if(kind==='kamuro')shell(n*.62,r*1.05,1.7,GOLD,lf*2,wd,{g:52,em:36,el:1.1,eh:GOLD+3,s:55,tw:.5});
 else if(kind==='palm'){var m=7+Math.floor(R()*4);for(var i=0;i<m;i++){var f=turn+i/m*TAU+(R()-.5)*.3,v=r*(.85+R()*.3)*1.6;self.add(x,y,Math.cos(f)*v,Math.sin(f)*v-22*sz,GOLD,lf*1.5,wd*2,{k:1.6,g:64,em:190,el:.9,eh:GOLD,s:88})}shell(n*.15,r*.28,2.3,a,lf*.8,wd,{})}
 else if(kind==='horse')ball(n*.32,r*.42,1.6,function(vx,vy,z){self.add(x,y,vx,vy*.7-34*sz,GOLD,lf*2.2*(.85+R()*.3),wd,{k:1.1,g:72,z:z,em:36,el:1.1,eh:GOLD-3,s:78,tw:.2})});
 else if(kind==='cross'){var c1=10+Math.floor(R()*5);ball(c1,r*.95,1.5,function(vx,vy,z){self.add(x,y,vx,vy,48,.5+R()*.05,wd*1.6,{k:1.5,s:45,em:34,eh:46,split:r,h3:a})})}
 else if(kind==='saturn'){shell(n*.55,r*.55,2.4,a,lf,wd,{h2:a});var tl=.2+R()*.3,rt=(R()-.5)*1.3,m2=Math.round(26+r*.42),c=Math.cos(rt),s=Math.sin(rt);for(var q=0;q<m2;q++){var g=q/m2*TAU,X=Math.cos(g)*r*1.08*2.2,Y=Math.sin(g)*r*1.08*tl*2.2;self.add(x,y,X*c-Y*s,X*s+Y*c,b,lf*1.1,wd*1.15,{k:2.2})}}
 else if(kind==='pistil'){shell(n*.7,r,2.1,a,lf*1.15,wd,{em:r>70?7:0,eh:a,h2:R()<.35?b:a});shell(n*.3,r*.5,2.1,b,lf,wd,{});if(r>60)shell(n*.1,r*.2,2.1,50,lf*.9,wd,{s:30})}
 else if(kind==='spider')shell(n*.38,r*1.15,3.1,48,lf*.95,wd*.95,{s:22,g:22,em:20,eh:46});
 else if(kind==='crackle')shell(n*.6,r,2.1,GOLD,lf*1.1,wd*.9,{em:8,eh:GOLD,pop:1,h2:b});
 else if(kind==='strobe')shell(n*.6,r,2.2,a,lf*1.7,wd*1.25,{blink:1,g:24,s:R()<.5?15:90});
 else if(kind==='leaves')shell(16+r*.12,r*.8,2.4,a,lf*2.5,wd*1.8,{g:22,sway:1,h2:b});
 else{var cut=R()*TAU,cc=Math.cos(cut),cs=Math.sin(cut),two=[a,b];ball(n,r,2.2,function(vx,vy,z){self.add(x,y,vx,vy,two[vx*cc+vy*cs>0?0:1],lf*(1.05+R()*.12),wd*1.1,{k:2.2,z:z,em:r>75?6:0,eh:GOLD})})}};
Sky.prototype.step=function(dt){var cx=this.cx,i,p,self=this;
 if(!this.P.length&&!this.Q.length){if(this.dirty){cx.clearRect(0,0,this.w,this.h);this.dirty=false}return}
 this.dirty=true;this.fd=(this.fd||0)+dt;if(this.fd>.05){/* small steps round off and leave smudges */cx.globalCompositeOperation='destination-out';cx.fillStyle='rgba(0,0,0,'+(1-Math.exp(-this.fd*8)).toFixed(3)+')';cx.fillRect(0,0,this.w,this.h);this.fd=0}cx.globalCompositeOperation='lighter';cx.lineCap='round';
 this.Q=this.Q.filter(function(q){q.t+=dt;var u=Math.min(1,q.t/q.T),e=1-Math.pow(1-u,2.1),X=q.x0+(q.x-q.x0)*e+Math.sin(q.wob+q.t*13)*q.amp*(1-u),Y=self.h+(q.y-self.h)*e;
  if(q.py){cx.strokeStyle='hsla(40,100%,78%,'+(.8-.45*u)+')';cx.lineWidth=q.r>70?1.8:1.2;cx.beginPath();cx.moveTo(q.px,q.py);cx.lineTo(X,Y);cx.stroke();if(R()<dt*34)self.add(X,Y,(R()-.5)*14,16+R()*18,38,.25+R()*.35,.8,{k:1,g:30,em:0,s:95})}
  q.px=X;q.py=Y;if(u>=1){self.burst(X,Y,q.r);return false}return true});
 var L=this.P;this.P=[];for(i=0;i<L.length;i++){p=L[i];p.t+=dt;var u=p.t/p.L;
  if(p.flash){if(u<1){var f=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);f.addColorStop(0,'hsla('+p.h+',100%,92%,'+(.3*(1-u)).toFixed(3)+')');f.addColorStop(1,'hsla('+p.h+',100%,60%,0)');cx.fillStyle=f;cx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);this.P.push(p)}continue}
  if(u>=1){if(p.split){var g0=Math.atan2(p.vy,p.vx)+Math.PI/4;for(var c=0;c<4;c++){var g=g0+c*TAU/4;this.add(p.x,p.y,Math.cos(g)*p.split*.85+p.vx*.35,Math.sin(g)*p.split*.85+p.vy*.35,p.h3,.75+R()*.12,1.3,{k:2.3,em:10,eh:46})}}
   if(p.pop&&R()<.7){cx.fillStyle='hsla(48,100%,88%,.95)';for(var d=0;d<4;d++){cx.beginPath();cx.arc(p.x+(R()-.5)*9,p.y+(R()-.5)*9,.5+R()*.8,0,7);cx.fill()}}continue}
  if(p.sway)p.vx+=Math.sin(p.t*5+p.w*40+p.L*60)*46*dt;var ox=p.x,oy=p.y,dr=Math.exp(-p.k*dt);p.vx*=dr;p.vy=p.vy*dr+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;this.P.push(p);
  if(p.em&&u<.8&&R()<p.em*dt)this.add(p.x,p.y,p.vx*.12+(R()-.5)*7,p.vy*.12+(R()-.5)*7,p.eh,.3+R()*.55+(p.el||0)*(.5+R()*.5),p.el?.9:.7,{k:1.5,g:26,s:95,tw:.7});
  /* white-hot, then full color, then the second color, then a fading ember */
  var hue=p.h2!=null&&u>.5?p.h2:p.h,li=u<.12?90-u*190:u>.8?66-(u-.8)*110:66,al=(u<.6?1:1-(u-.6)/.4)*p.z;if(p.tw&&R()<p.tw*(u>.35?1:.3))al*=.18;if(p.blink&&u>.25&&Math.sin(p.t*(38+p.L*9)+p.L*900)<.35)al=0;if(al<.02)continue;
  if(p.w>.95&&!small){cx.strokeStyle='hsla('+hue+','+p.s+'%,55%,'+(al*.2).toFixed(3)+')';cx.lineWidth=p.w*3.6;cx.beginPath();cx.moveTo(ox,oy);cx.lineTo(p.x,p.y);cx.stroke()}
  cx.strokeStyle='hsla('+hue+','+p.s+'%,'+li.toFixed(0)+'%,'+al.toFixed(3)+')';cx.lineWidth=p.w;cx.beginPath();cx.moveTo(ox,oy);cx.lineTo(p.x+.01,p.y);cx.stroke()}
 cx.globalCompositeOperation='source-over'};
/* single shells, with a volley now and then */
Sky.prototype.show=function(now,every){var Z=this.zones.length,f=now%26000<4200;if(now<this.next||!Z)return;var n=f?2:R()<.3?3:R()<.5?2:1;if(this.P.length>(small?700:2800))n=1;for(var i=0;i<n;i++)this.launch(n===1?null:(i+Math.floor(R()*2))%Z);this.next=now+every*(f?.55:n>1?1.3:.9)*(.6+R()*.8)};
Sky.prototype.still=function(L){var s=this;L.forEach(function(b){s.burst(b[0],b[1],b[2],b[3])});for(var i=0;i<48;i++)s.step(1/60)};

/* ---- placing ---- */
function off(){[box,side&&side.cv,mast&&mast.cv].forEach(function(e){if(e)e.style.display='none'});sig=''}
function place(){
 if(Date.now()>=END){off();clearInterval(iv);return}
 var m=document.querySelector('header.mast'),v=m&&m.getBoundingClientRect(),n=document.getElementById('nav');if(!v||v.width<200||v.height<60){off();return}
 if(!box){box=document.createElement('div');box.id='ny27';str=document.createElement('div');msg=document.createElement('div');msg.className='nym';msg.textContent='Happy New Year 2027';box.appendChild(str);box.appendChild(msg);document.body.appendChild(box);
  var a=document.createElement('canvas');a.id='nySide';document.body.insertBefore(a,document.body.firstChild);side=new Sky(a);var b=document.createElement('canvas');b.id='nyMast';mast=new Sky(b);mast.calm=true;[box,a,b].forEach(function(e){e.setAttribute('aria-hidden','true')})}
 if(mast.cv.parentNode!==m)m.insertBefore(mast.cv,m.firstChild);
 var W=Math.round(v.width),H=Math.round(v.height),L=Math.round(v.left+scrollX),T=Math.round(v.top+scrollY),D=document.documentElement.clientWidth,gap=n?n.getBoundingClientRect().top-v.bottom:0;
 /* the side sky ends where the event cards begin */
 var rail=document.getElementById('rails27'),rt=1e9;if(rail)[].forEach.call(rail.querySelectorAll('*'),function(e){var q=e.getBoundingClientRect();if(q.height>8&&q.width>40)rt=Math.min(rt,q.top+scrollY)});
 var ph=D<760&&n,top=ph?Math.round(v.bottom+scrollY):20,SH=ph?Math.round(n.getBoundingClientRect().bottom-v.bottom+20):L>=120?Math.round(Math.min(700,rt<1e9?rt-14:560)-top):0;if(SH<100)SH=0;
 var s=[L,T,W,H,Math.round(gap),D,Math.round(SH/12)].join();if(s===sig)return;sig=s;small=D<760;
 box.style.display=mast.cv.style.display='';box.style.width=W+'px';box.style.height=H+'px';box.style.transform='translate('+L+'px,'+T+'px)';
 str.innerHTML=strand(W);msg.style.display=gap>=26?'':'none';msg.style.top=Math.round(H+gap/2-10)+'px';
 mast.size(m.clientWidth,H,[[0,m.clientWidth]],small?74:120);
 side.cv.style.display=SH?'':'none';side.cv.style.top=top+'px';side.cv.style.opacity=ph?.6:1;side.calm=!!ph;if(SH)side.size(D,SH,ph?[[0,D]]:[[0,L-4],[L+W+4,D-L-W-4]],ph?85:Math.min(185,L*.64));else side.zones=[];
 if(STILL){mast.still([[W*.1,H*.5,small?34:70,'chrys'],[W*.9,H*.45,small?38:80,'pistil']]);if(SH&&!ph)side.still([[L*.5,SH*.32,L*.4,'pistil'],[L*.3,SH*.75,L*.2,'peony'],[D-L*.45,SH*.4,L*.42,'chrys'],[D-L*.7,SH*.8,L*.18,'saturn']])}}
function live(s){if(!s.zones.length||s.cv.style.display==='none')return false;var r=s.cv.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}
function tick(now){var dt=Math.min(.04,(now-last)/1e3);last=now;
 if(box&&sig&&!document.hidden){if(live(side)){side.show(now,small?900:480);side.step(dt)}if(live(mast)){mast.show(now,small?600:1000);mast.step(dt)}}
 if(Date.now()<END)requestAnimationFrame(tick)}
function start(){place();iv=setInterval(place,400);addEventListener('resize',place);if(!STILL)requestAnimationFrame(tick)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

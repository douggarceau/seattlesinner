/* 3D masthead (owner, Dec 30, 2026: "can you make my guitar doug report masthead 3d").
   SEATTLE as solid steel letters, drawn live on the reader's graphics chip with plain WebGL, no library.
   The letters come from mast3d.bin (built by tools/mast3d/build.py from Playfair Display Black, SIL Open Font License).
   The flat silver name loads first and stays wherever the font or the file is missing. A browser without WebGL shows
   img/mast3d-still.webp, a picture of the same letters. Black, white and silver only. */
(()=>{'use strict';
if(window.__mast3d)return;window.__mast3d=1;
const me=document.currentScript,BIN=new URL('mast3d.bin'+((me&&me.src.match(/\?.*/))||[''])[0],me?me.src:location.href).href;
const SEL='header.mast .wm27 .n,a.mast>b',still=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const PADX=.62,PADY=.5,CAM=5.6;/* room round the word and camera distance, in ems */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;
uniform vec2 off;uniform mat3 R;uniform vec4 pr;uniform float cam;
out vec3 N,W;out vec2 T;out float D;
void main(){vec3 q=p*1.63835;q.z*=1.;D=q.z;q.xy+=off;T=q.xy;vec3 w=R*q;N=R*n;W=w;
 float k=cam/(cam-w.z);vec2 s=(w.xy-pr.zw)*k+pr.zw;/* pr.zw: vanishing point */
 gl_Position=vec4(s*pr.xy*(1./k),-w.z*.1*(1./k),1./k);}`;
const FS=`#version 300 es
precision highp float;in vec3 N,W;in vec2 T;in float D;out vec4 o;
uniform float t,cam,px,depth;uniform vec2 vp;uniform vec3 sw;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float vn(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
/* soft box light: 1 inside, eased edges */
float bx(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}
/* the studio the metal reflects: gray panels in a black room */
float env(vec3 d,float r){
 float az=atan(d.x,d.z),el=d.y;
 float c=mix(.10,.24,smoothstep(-.6,.9,el));
 c+=1.75*bx(el,.12,.84,.09+r)*(.6+.4*cos(az));               /* big panel overhead */
 c+=.50*bx(el,-.95,-.34,.10+r)*bx(az,-1.7,1.7,.5);           /* floor bounce in front */
 c+=1.9*bx(az,-1.70,-.98,.10+r)*bx(el,-.60,.80,.2);          /* tall panel, left */
 c+=1.2*bx(az,1.02,1.62,.10+r)*bx(el,-.60,.75,.2);           /* tall panel, right */
 float b=az-sw.x-el*.55;                                      /* the light that travels */
 c+=sw.y*(exp(-b*b/(2.*(.03+r*r)))+.4*exp(-(b+.40)*(b+.40)/(2.*(.006+r*r))));
 return c;}
void main(){
 vec3 n=normalize(N),v=normalize(vec3(vp,cam)-W);
 float side=smoothstep(.35,.05,abs(n.z)),face=smoothstep(.90,.995,n.z);
 /* brushed grain runs along the word; it fades before it gets finer than a pixel */
 float fr=clamp(1.-px*150.,0.,1.),fr2=clamp(1.-px*62.,0.,1.);
 float g=(vn(T.y*300.+3.*vn(T.x*1.7))-.5)*fr+(vn(T.y*124.+2.*vn(T.x*1.1+9.))-.5)*fr2*.8;
 /* the faces are very slightly domed, so they pick up a full range of light from top to bottom */
 n=normalize(n+vec3(T.x*.035,T.y*.98,0.)*face+vec3(0.,g*.032*mix(.4,1.,face),0.));
 float r=mix(.10,.20,face)+side*.12;
 /* brushing smears reflections up and down: several samples across the grain */
 float c=0.,ws=0.;
 for(int i=-3;i<=3;i++){float k=float(i)/3.;float w=exp(-k*k*1.6);vec3 m=normalize(n+vec3(0.,k*mix(.08,.17,face),0.));c+=w*env(reflect(-v,m),r);ws+=w;}
 c/=ws;
 float nv=max(dot(n,v),0.),F=.70+.30*pow(1.-nv,5.);
 c*=F*(1.+g*.26*face);
 float dp=clamp((depth*.5-D)/depth,0.,1.);
 c*=mix(1.,mix(.80,.20,dp),side);            /* the sides fall into shadow */
 c=c*1.12;c=(c*(1.+c*.10))/(1.+c*.62);
 o=vec4(vec3(pow(clamp(c,0.,1.),1./2.2)),1.);}`;
let geo;const load=()=>geo||(geo=fetch(BIN).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));return{h,v:new Int16Array(b,4+n,h.nv*6),i:new Uint16Array(b,4+n+h.nv*12,h.ni)}}));
/* where the browser set each flat letter: the 3D name sits exactly on it */
function place(el,G,cv){
 const word=el.textContent.trim().toUpperCase(),tn=[...el.childNodes].find(n=>n.nodeType===3&&n.data.trim());if(!tn)return null;
 const fs=parseFloat(getComputedStyle(el).fontSize),box=el.getBoundingClientRect(),s=tn.data.length-tn.data.trimStart().length,r=document.createRange(),X=[];let y=0,hh=0;
 for(let i=0;i<word.length;i++){r.setStart(tn,s+i);r.setEnd(tn,s+i+1);const q=r.getBoundingClientRect();if(!q.width)return null;X.push(q.left);y=q.top;hh=q.height}
 const h=G.h,base=y+hh*h.asc/(h.asc+h.desc),end=X[X.length-1]+h.g[word[word.length-1]].adv*fs,cx=(X[0]+end)/2,cy=base-h.cap*fs/2,w=(end-X[0])/fs+2*PADX,ht=h.cap+2*PADY;
 cv.style.setProperty('width',w*fs+'px','important');cv.style.setProperty('height',ht*fs+'px','important');
 cv.style.left=(cx-box.left-el.clientLeft-w*fs/2)+'px';cv.style.top=(cy-box.top-el.clientTop-ht*fs/2)+'px';
 return{fs,X:X.map(x=>(x-cx)/fs),w,ht,cap:h.cap}}
const LOOK='position:absolute!important;left:0;top:0;pointer-events:none!important;display:block!important;max-width:none!important;opacity:0;transition:opacity .5s ease;z-index:1;filter:none!important;background:none!important';
function show(el,cv){el.classList.add('m3d-host');if(getComputedStyle(el).position==='static')el.style.setProperty('position','relative','important');el.appendChild(cv)}
function picture(el,G){if(el.textContent.trim().toUpperCase()!=='SEATTLE')return;const im=new Image();im.className='m3d';im.alt='';im.setAttribute('aria-hidden','true');im.style.cssText=LOOK;
 im.onload=()=>{if(!place(el,G,im))return;show(el,im);const again=()=>place(el,G,im);again();new ResizeObserver(again).observe(el);addEventListener('resize',again,{passive:true});setTimeout(()=>{im.style.setProperty('opacity','1');el.classList.add('m3d-on')},30)};
 im.src=new URL('img/mast3d-still.webp',BIN).href}
function make(el,G){
 let cv,gl,frozen=false;
 for(const slow of[false,true]){/* a computer with no real graphics chip gets one still 3D picture, never the moving one */
  cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:!slow&&!window.__m3dSoft});if(gl){frozen=slow;break}}
 if(!gl)return picture(el,G);
 cv.className='m3d';cv.setAttribute('aria-hidden','true');
 cv.style.cssText=LOOK;
 const quiet=()=>frozen||still.matches;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error('link');gl.useProgram(P);
 const U=n=>gl.getUniformLocation(P,n),u={off:U('off'),R:U('R'),pr:U('pr'),cam:U('cam'),px:U('px'),depth:U('depth'),vp:U('vp'),sw:U('sw')};
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,G.v,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,G.i,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
 let L=null,raf=0,slowT=0,slowN=0,on=false,seen=true,mx=0,my=0,tx=0,ty=0,hov=0,t0=performance.now(),last=0,dead=false;
 const word=el.textContent.trim().toUpperCase();
 function layout(){const q=place(el,G,cv);if(!q)return false;L=q;
  const d=Math.min(3,Math.max(2,devicePixelRatio||1)),W=Math.round(q.w*q.fs*d),H=Math.round(q.ht*q.fs*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  L.px=1/(q.fs*Math.min(d,devicePixelRatio||1));return true}
 function draw(s){if(!L)return;
  const a=quiet(),dr=a?-.06:Math.sin(s*.42)*.125,yaw=dr*(1-hov)+mx*.17*hov,pit=(a?.05:.035+Math.sin(s*.31+1)*.03)*(1-hov)+(.03+my*.09)*hov;
  const c1=Math.cos(yaw),s1=Math.sin(yaw),c2=Math.cos(pit),s2=Math.sin(pit);
  gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix3fv(u.R,false,[c1,s2*s1,-c2*s1, 0,c2,s2, s1,-s2*c1,c2*c1]);
  const vx=0,vy=VY;gl.uniform4f(u.pr,2/L.w,2/L.ht,vx,vy);gl.uniform1f(u.cam,CAM);gl.uniform2f(u.vp,vx,vy);gl.uniform1f(u.px,L.px);gl.uniform1f(u.depth,G.h.depth);
  const ph=a?.42:(s*.105)%1;gl.uniform3f(u.sw,-2.6+5.2*ph,a?.9:1.05*Math.sin(Math.PI*ph),0);
  for(let i=0;i<word.length;i++){const g=G.h.g[word[i]];gl.uniform2f(u.off,L.X[i],-L.cap/2);gl.vertexAttribPointer(0,3,gl.SHORT,true,12,g.v[0]*12);gl.vertexAttribPointer(1,3,gl.SHORT,true,12,g.v[0]*12+6);gl.drawElements(gl.TRIANGLES,g.i[1],gl.UNSIGNED_SHORT,g.i[0]*2)}}
 const VY=.56,step=fine.matches?0:30;
 function frame(n){raf=0;if(dead)return;if(!on||document.hidden||!cv.isConnected)return;
  if(n-last>=step){if(last&&n-last<900){slowT+=n-last;if(++slowN===50){if(slowT/50>95)frozen=true;slowN=slowT=0}}/* too slow to look smooth: hold still */
   last=n;mx+=(tx-mx)*.07;my+=(ty-my)*.07;hov+=((performance.now()-lastMove<2600?1:0)-hov)*.035;draw(window.__m3dT!=null?window.__m3dT:(n-t0)/1000)}
  if(!quiet())raf=requestAnimationFrame(frame)}
 let lastMove=-1e9;const go=()=>{if(!raf&&on&&!document.hidden&&!dead)raf=requestAnimationFrame(frame)};
 const relay=()=>{if(dead)return;if(layout()){draw((performance.now()-t0)/1000);go()}};
 if(fine.matches)addEventListener('pointermove',e=>{if(!on)return;const b=cv.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-b.left-b.width/2)/(innerWidth*.5)));ty=Math.max(-1,Math.min(1,(e.clientY-b.top-b.height/2)/(innerHeight*.6)));lastMove=performance.now()},{passive:true});
 document.addEventListener('visibilitychange',go);still.addEventListener&&still.addEventListener('change',relay);
 const flat=()=>{dead=true;cancelAnimationFrame(raf);cv.remove();el.classList.remove('m3d-on')};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();flat()});
 if(!layout())return{wait:relay,cv};
 show(el,cv);
 layout();draw(0);
 setTimeout(()=>{if(dead)return;cv.style.opacity='1';el.classList.add('m3d-on')},30);
 new IntersectionObserver(E=>{on=E[E.length-1].isIntersecting;if(on)relay();else if(raf){cancelAnimationFrame(raf);raf=0}},{rootMargin:'40px'}).observe(cv);
 new ResizeObserver(relay).observe(el);addEventListener('resize',relay,{passive:true});
 return{cv,flat}}
const css=document.createElement('style');css.textContent='.m3d-host{overflow:visible!important}'+'.m3d-on'+':not(#m3a)'.repeat(40)+'{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;transition:color .4s ease,-webkit-text-fill-color .4s ease!important}@media print{.m3d{display:none!important}.m3d-on'+':not(#m3a)'.repeat(41)+'{color:#111!important;-webkit-text-fill-color:#111!important}}';document.head.appendChild(css);
let tries=0;function start(){const el=document.querySelector(SEL);
 if(!el){if(tries++<80)setTimeout(start,250);return}
 if(!el.getClientRects().length){const o=new ResizeObserver(()=>{if(el.getClientRects().length){o.disconnect();start()}});o.observe(document.body);o.observe(el);return}/* Crime Watch hides the masthead: wait for it */
 if(el.querySelector('.m3d'))return;
 const f='900 40px "Playfair Display"';
 Promise.all([load(),document.fonts.load(f,'SEATTLE')]).then(([G,F])=>{if(!F.length&&!document.fonts.check(f)||!F.length)return;/* another typeface is showing: leave the flat name */
  if([...el.textContent.trim().toUpperCase()].some(c=>!G.h.g[c]))return;try{make(el,G)}catch(e){window.__m3dErr=String(e&&e.message||e);el.querySelectorAll('.m3d').forEach(x=>x.remove());picture(el,G)}}).catch(e=>{window.__m3dErr=String(e&&e.message||e)})}
/* soon after the page itself is up; never wait on slow pictures or on a browser that is short of idle time */
let begun=0;const begin=()=>{if(!begun){begun=1;start()}};
const soon=()=>{if(window.requestIdleCallback)requestIdleCallback(begin,{timeout:900});setTimeout(begin,1000)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',soon,{once:true});else soon();
})();

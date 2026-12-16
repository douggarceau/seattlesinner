/* Show posters: margin boxes (evPoster) and the big flipping box under the cover (bigPoster).
   Everything is drawn from the calendar entry; no invented facts. */
(function(){
const H=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const clean=t=>String(t||'').split(/\s+[|@]\s+/)[0].split(/\s+[-–—]\s+(?=.*\b(tour|live|presents|show|concert)\b)/i)[0].replace(/\s*\b(all ages|21\+|18\+)\b.*$/i,'').replace(/\s*\((also|rescheduled)[^)]*\)/i,'').trim();
const GS={classical:'gala',theater:'marquee',jazz:'blue','r&b':'blue',electronic:'club',pop:'club','hip-hop':'club',latin:'club',family:'fair',community:'fair',worship:'fair',support:'fair',arts:'gallery',art:'gallery',opera:'gala',stage:'marquee',metal:'gig',punk:'gig',goth:'gig',rock:'gig',indie:'gig',live:'gig',folk:'gig',world:'gig',experimental:'gig'};
function kind(e,t){const g=String(e.genre||'').toLowerCase(),T=t.toLowerCase(),TV=(t+' '+(e.venue||'')).toLowerCase();
 if(/symphon|philharmon|orchestra|opera\b|ballet|nutcracker|chamber music|string quartet|choral|chorus|choir|messiah|recital|baroque|requiem/.test(T))return 'gala';
 if(GS[g])return GS[g];
 if(/symphony hall|carnegie|lincoln center|geffen hall/.test(TV))return 'gala';
 if(/broadway|musical|comedy|comedian|stand-up|improv/.test(T))return 'marquee';
 if(/jazz|blues|swing|big band/.test(T))return 'blue';
 if(/\bdj\b|dance party|rave/.test(T))return 'club';
 if(/fair|festival|parade|tree lighting|holiday|santa|pumpkin|lantern|zoo|storytime|craft|market/.test(T))return 'fair';
 if(/exhibit|gallery|museum|art show|lecture/.test(T))return 'gallery';
 return /^(live|rock|indie|pop|electronic|folk|r&b|latin|metal|hip-hop|punk|experimental|world|goth|country|music|blues|soul|reggae|funk)$/.test(g)?'gig':'fair'}
function when(e){const d=e.date?new Date(e.date+'T12:00:00'):null;
 return {DW:d?d.toLocaleDateString('en-US',{weekday:'long'}):'',dw:d?d.toLocaleDateString('en-US',{weekday:'short'}).toUpperCase():'',MO:d?d.toLocaleDateString('en-US',{month:'short'}).toUpperCase():'',MON:d?d.toLocaleDateString('en-US',{month:'long'}):'',DY:d?d.getDate():'',
  tm:String(e.time||'').replace(/:00/g,'').replace(/\s*(am|pm)/gi,(m,x)=>' '+x.toUpperCase()).trim()}}
window.__epKind=(e,t)=>kind(e,t);
const KICK={gala:'The Big Room',marquee:'On the Marquee',gig:'Loud & Live',blue:'Jazz After Dark',club:'Up Late',fair:'Hit the Streets',gallery:'Eyes Open'};
const GIGPAL=[{bg:'#FFFFFF',ink:'#fff',acc:'#DDE1E6'},{bg:'#5E6B7C',ink:'#fff',acc:'#DDE1E6'},{bg:'#DDE1E6',ink:'#0D0D0F',acc:'#FFFFFF'},{bg:'#5E6B7C',ink:'#fff',acc:'#DDE1E6'},{bg:'#FFFFFF',ink:'#fff',acc:'#0D0D0F'},{bg:'#0D0D0F',ink:'#fff',acc:'#DDE1E6'}];
const GALPAL=[['#DDE1E6','#FFFFFF','#5E6B7C'],['#FFFFFF','#5E6B7C','#DDE1E6'],['#5E6B7C','#DDE1E6','#FFFFFF']];
/* --- art --- */
function fan(col){let s='<svg class="art fan" viewBox="0 0 200 104" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g fill="none" stroke="'+col+'" stroke-width=".8">';
 for(let i=0;i<=18;i++){const a=Math.PI*(i/18),x=100-Math.cos(a)*96,y=102-Math.sin(a)*96;s+='<line x1="100" y1="102" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'"/>'}
 [30,52,74,96].forEach(r=>s+='<path d="M'+(100-r)+' 102A'+r+' '+r+' 0 0 1 '+(100+r)+' 102"/>');return s+'</g><circle cx="100" cy="102" r="14" fill="'+col+'"/></svg>'}
function rule(col){return '<svg class="art rule" viewBox="0 0 120 10" aria-hidden="true"><g fill="'+col+'"><rect x="0" y="4.5" width="48" height="1"/><rect x="72" y="4.5" width="48" height="1"/><path d="M60 0l5 5-5 5-5-5z"/><circle cx="51" cy="5" r="1.5"/><circle cx="69" cy="5" r="1.5"/></g></svg>'}
function speaker(c){let s='<svg class="art spk" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#0006"/>';[44,36,28,18].forEach((r,i)=>s+='<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="'+c+'" stroke-opacity="'+(0.25+i*0.15)+'" stroke-width="'+(i===3?6:2)+'"/>');return s+'<circle cx="50" cy="50" r="8" fill="'+c+'"/></svg>'}
function bunting(h){const C=['#FFFFFF','#5E6B7C','#FFFFFF','#5E6B7C','#DDE1E6','#FFFFFF'];let s='<svg class="art bunt" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q100 22 200 4" fill="none" stroke="#1A1B1F" stroke-width="1.2"/>';
 for(let i=0;i<10;i++){const x=6+i*19,y=4+Math.sin(Math.PI*(x/200))*9.5;s+='<path d="M'+x+' '+y.toFixed(1)+'l14 '+(1).toFixed(1)+'l-7 16z" fill="'+C[(i+h)%C.length]+'" stroke="#0002" stroke-width=".5"/>'}return s+'</svg>'}
function bauhaus(p,h){const r=h%3;return '<svg class="art bau" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="'+(r===0?68:34)+'" cy="34" r="30" fill="'+p[0]+'"/><rect x="'+(r===1?52:8)+'" y="56" width="40" height="40" fill="'+p[1]+'"/><path d="M'+(r===2?40:58)+' 96 L'+(r===2?70:88)+' 44 L'+(r===2?100:118)+' 96z" fill="'+p[2]+'"/><rect x="0" y="0" width="100" height="3" fill="#0D0D0F"/></svg>'}
function eq(n){let s='<span class="art eq" aria-hidden="true">';for(let i=0;i<n;i++)s+='<i style="animation-delay:-'+((i*0.37)%1.4).toFixed(2)+'s;height:'+(20+((i*53)%70))+'%"></i>';return s+'</span>'}
function sax(){return '<svg class="art horn" viewBox="0 0 100 160" aria-hidden="true"><path d="M58 4h10v8l-6 2v70c0 30-8 52-30 60-14 5-28-2-28-16 0-9 7-15 16-15 10 0 14 6 14 14l0 4c8-4 12-16 12-34V14l-6-2z" fill="#DDE1E6"/><g fill="#2A2D33">'+[30,44,58,72].map(y=>'<circle cx="62" cy="'+y+'" r="3"/>').join('')+'</g></svg>'}
/* --- margin poster (landscape ~300x180) --- */
window.evPoster=function(a,s){try{
 const e=s.ev||{},t=clean(s.bigText);if(!t)return;const st=kind(e,t),h=hash(t),w=when(e);
 const L=t.length,sz=L<=12?'s1':L<=24?'s2':L<=40?'s3':'s4';
 const ven=H(e.venue||''),hood=H(e.hood||''),vl=ven+(hood&&!ven.toLowerCase().includes(hood.toLowerCase())?' · '+hood:'');
 const title='<span class="ep-t '+sz+'">'+H(t)+'</span>',k='<span class="ep-k">'+(st==='marquee'&&/comed/i.test(t)?'Stand-Up, No Mercy':KICK[st])+'</span>',cta='<span class="ep-cta">Get in →</span>';
 const dl=[w.dw,w.MO&&(w.MO+' '+w.DY),w.tm].filter(Boolean).join(' · ');let h2,sty='';
 if(st==='gala')h2=fan('#DDE1E6')+k+title+'<span><span class="ep-d">'+H(dl)+'</span></span><span class="ep-v">'+vl+'</span>';
 else if(st==='marquee')h2='<span class="beam b1"></span><span class="beam b2"></span>'+k+title+'<span class="ep-foot"><span><span class="ep-d" style="display:block">'+H(dl)+'</span><span class="ep-v" style="display:block">'+vl+'</span></span>'+cta+'</span>';
 else if(st==='gig'){const P=GIGPAL[h%GIGPAL.length];sty='--bg:'+P.bg+';--ink:'+P.ink+';--acc:'+P.acc;h2=speaker(P.ink)+k+title+'<span class="ep-d">'+H(w.MO)+'<b>'+w.DY+'</b>'+H(w.tm)+'</span><span class="ep-foot"><span class="ep-v">'+vl+'</span>'+cta+'</span>'}
 else if(st==='blue')h2='<span class="ep-d">'+H(w.dw)+'<b>'+w.DY+'</b>'+H(w.MO)+'<i>'+H(w.tm)+'</i></span><span class="ep-main">'+k+title+'<span class="ep-v">'+vl+'</span></span>'+cta;
 else if(st==='club')h2=eq(18)+k+title+'<span class="ep-foot"><span><span class="ep-d" style="display:block">'+H(dl)+'</span><span class="ep-v" style="display:block">'+vl+'</span></span>'+cta+'</span>';
 else if(st==='fair')h2=bunting(h)+k+title+'<span class="ep-d">'+H(dl)+(ven?' · '+ven:'')+'</span>';
 else h2=bauhaus(GALPAL[h%3],h)+k+title+'<span class="ep-foot"><span class="ep-d">'+H(dl)+'</span><span class="ep-v">'+vl+'</span></span>';
 const box=a.parentNode;box.classList.add('evp');['border','border-top','outline'].forEach(x=>box.style.setProperty(x,'0','important'));
 a.innerHTML='<span class="ep ep-'+st+' pv'+(h%4)+'" style="'+sty+'">'+h2+'</span>';
}catch(_){}};
/* --- big poster (portrait 2:3, the flipping box under the cover) --- */
window.bigPoster=function(e,region){try{
 const t=clean(e.artists);if(!t)return null;const st=kind(e,t),h=hash(t),w=when(e);
 const L=t.length,sz=L<=10?'x1':L<=18?'x2':L<=30?'x3':L<=48?'x4':'x5';
 const ven=H(e.venue||''),addr=H(String(e.address||'').replace(/,?\s*(Rhode Island|Massachusetts|New York),?\s*(RI|MA|NY)?\s*\d{5}.*$/i,'').replace(e.venue+', ','')),hood=H(e.hood||'');
 const title='<span class="bp-t '+sz+'">'+H(t)+'</span>';const reg=H(region||'');
 const go='<span class="bp-go">'+(e.url?'Get in':'See what\'s on')+' →</span>';
 let b,sty='';
 if(st==='gala')b='<span class="bp-frame"></span>'+fan('#DDE1E6')+'<span class="bp-k">'+KICK.gala+' · '+reg+'</span>'+title+rule('#DDE1E6')+'<span class="bp-d">'+H(w.DW)+'<br>'+H(w.MON)+' '+w.DY+(w.tm?' · '+H(w.tm):'')+'</span><span class="bp-v">'+ven+(addr?'<small>'+addr+'</small>':'')+'</span>'+go;
 else if(st==='marquee')b='<span class="cur l"></span><span class="cur r"></span><span class="beam b1"></span><span class="beam b2"></span><span class="bp-sign"><span>'+(/comed/i.test(t)?'Stand-Up':'On the Marquee')+'</span></span>'+title+'<span class="bp-d">'+H(w.dw)+' · '+H(w.MO)+' '+w.DY+(w.tm?' · '+H(w.tm):'')+'</span><span class="bp-v">'+ven+(hood?'<small>'+hood+'</small>':'')+'</span>'+go;
 else if(st==='gig'){const P=GIGPAL[h%GIGPAL.length];sty='--bg:'+P.bg+';--ink:'+P.ink+';--acc:'+P.acc;b='<span class="bp-k">'+reg+' · Live</span>'+title+speaker(P.ink)+'<span class="bp-tear"><b>'+H(w.dw)+'</b><b class="n">'+H(w.MO)+' '+w.DY+'</b>'+(w.tm?'<b>'+H(w.tm)+'</b>':'')+'</span><span class="bp-v">'+ven+(hood?' · '+hood:'')+'</span>'+go}
 else if(st==='blue')b='<span class="disc"><b>'+w.DY+'</b><i>'+H(w.MO)+'</i></span>'+'<span class="bp-k">'+KICK.blue+' · '+reg+'</span>'+title+'<span class="bars"><i></i><i></i><i></i></span><span class="bp-d">'+H(w.DW)+(w.tm?' · '+H(w.tm):'')+'</span><span class="bp-v">'+ven+(hood?'<small>'+hood+'</small>':'')+'</span>'+go;
 else if(st==='club')b='<span class="laser"></span><span class="floor"></span>'+eq(24)+'<span class="bp-k">'+reg+' · Live</span>'+title+'<span class="bp-d">'+H(w.dw)+' · '+H(w.MO)+' '+w.DY+(w.tm?' · '+H(w.tm):'')+'</span><span class="bp-v">'+ven+'</span>'+go;
 else if(st==='fair')b=bunting(h)+'<span class="bp-k">'+KICK.fair+'</span>'+title+'<span class="bp-ticket"><b>'+H(w.DW)+'</b><b class="n">'+H(w.MON)+' '+w.DY+'</b>'+(w.tm?'<b>'+H(w.tm)+'</b>':'')+'</span><span class="bp-v">'+ven+(addr?'<small>'+addr+'</small>':'')+'</span>'+go;
 else b=bauhaus(GALPAL[h%3],h)+'<span class="bp-k">'+KICK.gallery+' · '+reg+'</span>'+title+'<span class="bp-d">'+H(w.DW)+', '+H(w.MON)+' '+w.DY+(w.tm?' · '+H(w.tm):'')+'</span><span class="bp-v">'+ven+(addr?'<small>'+addr+'</small>':'')+'</span>'+go;
 const art=true,alt=window.EP_COAST&&((h+Math.floor(Date.now()/36e5))%2);return '<span class="bp bp-'+st+' pv'+(h%4)+(art?' art':'')+(alt?' alt':'')+'" style="'+sty+'">'+b+'</span>';
}catch(_){return null}};


/* Church poster: every church with its next service, from each church's own calendar listings */
let WS=null;function worshipLoad(){if(WS)return;WS=[];fetch('data/cal.json?'+Math.floor(Date.now()/6e5)).then(r=>r.json()).then(j=>{const td=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});const end=new Date(Date.now()+8*864e5).toLocaleDateString('en-CA',{timeZone:'America/New_York'});
 const m=new Map();(j.events||[]).filter(e=>e.genre==='worship'&&e.date>=td&&e.date<=end&&/mass|service|worship|liturgy|eucharist|vespers|prayer|sunday/i.test((e.artists||'')+' '+(e.time||''))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).forEach(e=>{if(!m.has(e.venue))m.set(e.venue,e)});WS=[...m.values()].slice(0,6)}).catch(()=>{})}
window.worshipPoster=function(region){worshipLoad();if(!WS||WS.length<2)return null;
 const cross='<svg class="wcross" viewBox="0 0 40 60" aria-hidden="true"><path d="M16 0h8v16h16v8H24v36h-8V24H0v-8h16z" fill="url(#wg)"/><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#DDE1E6"/><stop offset="1" stop-color="#DDE1E6"/></linearGradient></defs></svg>';
 const rows=WS.map(e=>{const d=new Date(e.date+'T12:00:00');return '<span class="wr"><b>'+H(e.venue)+'</b><i>'+H(d.toLocaleDateString('en-US',{weekday:'short'}))+' · '+H(String(e.time||'').split(/[–-]/)[0].trim())+' · '+H(String(e.artists||'').replace(/\s+at\s+.*$/i,''))+'</i></span>'}).join('');
 return '<span class="bp bp-worship art'+(window.EP_COAST&&Math.random()<.5?' alt':'')+'"><span class="warch"></span>'+cross+'<span class="bp-k">Worship · '+H(region||'')+'</span><span class="wt">Services This Week</span><span class="wrows">'+rows+'</span><span class="wf">Times from each church’s own calendar</span></span>'};
/* This Week lineup poster (bridge photo) for Jamestown and Rhode Island */
window.weekPoster=function(region,E){if(!/jamestown|rhode island/i.test(region||'')||!E||E.length<3)return null;
 const wk=new Date(Date.now()+7*864e5).toLocaleDateString('en-CA',{timeZone:'America/New_York'});const L=E.filter(e=>e.date<=wk).slice(0,6);if(L.length<3)return null;
 const wv=['','w2','w3'][Math.floor(Math.random()*3)];return '<span class="bp bp-week '+wv+'"><span class="wk-ph"></span><span class="wk-p"><span class="bp-k">This week '+(/jamestown/i.test(region)?'on the island':'in Rhode Island')+'</span>'+L.map(e=>{const d=new Date(e.date+'T12:00:00');return '<span class="wk-r"><b>'+H(d.toLocaleDateString('en-US',{weekday:'short'}))+'<i>'+d.getDate()+'</i></b><span><em>'+H(clean(e.artists))+'</em><small>'+H([e.time,e.venue].filter(Boolean).join(' · '))+'</small></span></span>'}).join('')+'</span></span>'};
/* --- story & headline cards: every margin card is artwork --- */
function vinyl(lab){let s='<svg class="art vin" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#0D0D0F"/>';for(let r=46;r>20;r-=2.2)s+='<circle cx="50" cy="50" r="'+r.toFixed(1)+'" fill="none" stroke="#FFFFFF'+(r%4<2?'14':'0a')+'" stroke-width=".6"/>';return s+'<path d="M50 1a49 49 0 0 1 42 24L50 50z" fill="#FFFFFF10"/><circle cx="50" cy="50" r="17" fill="'+lab+'"/><circle cx="50" cy="50" r="2.2" fill="#0D0D0F"/></svg>'}
function masks(c){return '<svg class="art msk" viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke="'+c+'" stroke-width="2.2"><path d="M8 10q22-8 44 0v22c0 16-10 28-22 28S8 48 8 32z"/><path d="M68 18q22-8 44 0v22c0 16-10 28-22 28S68 56 68 40z"/></g><g fill="'+c+'"><path d="M18 26q5-4 10 0q-5 3-10 0zM32 26q5-4 10 0q-5 3-10 0zM20 42q10 9 20 0q-10 3-20 0z"/><path d="M78 34q5 4 10 0q-5-3-10 0zM92 34q5 4 10 0q-5-3-10 0zM80 56q10-9 20 0q-10-3-20 0z"/></g></svg>'}
function confetti(h){const C=['#FFFFFF','#DDE1E6','#5E6B7C','#5E6B7C','#DDE1E6','#FFFFFF'];let s='<svg class="art cft" viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';let x=h;for(let i=0;i<34;i++){x=(x*1103515245+12345)>>>0;const px=x%300,py=(x>>>9)%180,r=(x>>>17)%3,c=C[(x>>>5)%C.length];s+=r===0?'<circle cx="'+px+'" cy="'+py+'" r="3" fill="'+c+'"/>':'<rect x="'+px+'" y="'+py+'" width="7" height="3" fill="'+c+'" transform="rotate('+((x>>>11)%180)+' '+px+' '+py+')"/>'}return s+'</svg>'}
const STPAL=[['#1A1B1F','#DDE1E6'],['#1A1B1F','#FFFFFF'],['#1A1B1F','#DDE1E6'],['#2A2D33','#FFFFFF'],['#1A1B1F','#DDE1E6']];
window.artCard=function(a,s){try{
 if(window.EP_GOTHAM&&window.evPoster&&a.closest&&a.closest('.lsrow')){const P=(window.jtEvPool&&window.jtEvPool())||[];const n=(window.__gsw=(window.__gsw||0)+1);
  if(P.length>=4&&n%4!==0){const nz=x=>String(x||'').toLowerCase().replace(/\s+/g,' ').trim();const vis=new Set([...document.querySelectorAll('.lsrow .lspot .ep-t')].filter(e=>!a.contains(e)).map(e=>nz(e.textContent)));
   let ev=null;for(let k=0;k<P.length;k++){const c=P[(window.__gsi=(window.__gsi||0)+1)%P.length];if(c&&c.ev&&!vis.has(nz(String(c.bigText).split(/\s+[|@]\s+/)[0]))){ev=c;break}}
   if(ev){const box=a.parentNode;box.className=box.className.replace(/\bt-st\b/,'t-mu');a.href=ev.href;delete a.dataset.story;if(ev.view)a.dataset.go=ev.view;else delete a.dataset.go;if(ev.ext){a.target='_blank';a.rel='noopener'}else{a.removeAttribute('target');a.removeAttribute('rel')}a.setAttribute('aria-label',ev.bigText);window.evPoster(a,ev);return}}}
 if(s.story&&!s.ext&&typeof STORIES!=='undefined'&&STORIES.some(x=>x.slug===s.story)){const st=STORIES.find(x=>x.slug===s.story);const box=a.parentNode;box.classList.add('evp');['border','border-top','outline'].forEach(x=>box.style.setProperty(x,'0','important'));
  const mast=window.EP_MAST||{};const L=String(st.title).length;
  a.innerHTML='<span class="ep os'+(mast.img?' os-img':'')+'" style="'+(mast.img?'--osimg:url('+mast.img+')':'')+'">'+(mast.img?'':'<span class="os-m"><i>'+H(mast.top||'')+'</i><b>'+H(mast.name||'')+'</b></span>')+'<span class="os-tag">Our story</span><span class="os-t'+(L>70?' sm':'')+'">'+H(st.title)+'</span><span class="os-go">Read the story →</span></span>';return}
 const t=String(s.bigText||s.name||'').trim();if(!t)return;const h=hash(t);
 const st=(typeof STORIES!=='undefined'&&s.story)?STORIES.find(x=>x.slug===s.story):null;
 const ext=!st&&s.ext;const topic=st?String(st.topic||''):'news';
 let v=ext?'press':/music/.test(topic)?'vinyl':/stage|comedy|theat/.test(topic)?'stage':/family|people|community/.test(topic)||(st&&st.theme==='halloween')?'party':'cover';
 const L=t.length,sz=L<=34?'s1':L<=56?'s2':L<=80?'s3':'s4';
 const kick=H(String(s.tag||'').replace(/^RHODE ISLAND NEWS|^FEATURED STORY/i,m=>m.toLowerCase().includes('news')?'Local news':'Featured story'));
 const outlet=H(s.name||'');let b,sty='';
 if(v==='press')b='<span class="ac-mast">'+outlet+'</span><span class="ac-k">'+kick+'</span><span class="ac-t '+sz+'">'+H(t)+'</span><span class="ac-go">Read it at '+outlet+' ↗</span>';
 else if(v==='vinyl'){const P=STPAL[h%STPAL.length];sty='--bg:'+P[0]+';--ac:'+P[1];b=vinyl(P[1])+'<span class="ac-k">'+kick+'</span><span class="ac-t '+sz+'">'+H(t)+'</span><span class="ac-go">Read the story →</span>'}
 else if(v==='stage')b='<span class="beam b1"></span>'+masks('#DDE1E6')+'<span class="ac-k">'+kick+'</span><span class="ac-t '+sz+'">'+H(t)+'</span><span class="ac-go">Read the story →</span>';
 else if(v==='party')b=confetti(h)+'<span class="ac-k">'+kick+'</span><span class="ac-t '+sz+'">'+H(t)+'</span><span class="ac-go">Read the story →</span>';
 else{const P=GALPAL[h%3];sty='--c1:'+P[0]+';--c2:'+P[1];b='<span class="ac-band"></span><span class="ac-dot"></span><span class="ac-k">'+kick+'</span><span class="ac-t '+sz+'">'+H(t)+'</span><span class="ac-go">Read the story →</span>'}
 const box=a.parentNode;box.classList.add('evp');['border','border-top','outline'].forEach(x=>box.style.setProperty(x,'0','important'));
 a.innerHTML='<span class="ep ac ac-'+v+'" style="'+sty+'">'+b+'</span>';
}catch(_){}};
/* --- auto-fit titles so no word ever breaks --- */
function fit(el){if(el.dataset.fit)return;const cs=getComputedStyle(el);let f=parseFloat(cs.fontSize);if(!f||!el.clientWidth)return;el.dataset.fit=1;let n=0;
 while((el.scrollWidth>el.clientWidth+1||el.scrollHeight-el.clientHeight>f*.55)&&f>9&&n++<40){f*=.93;el.style.fontSize=f.toFixed(1)+'px'}}
function scaleAll(){document.querySelectorAll('.lsrow .lspot.evp>a>.ep').forEach(ep=>{const box=ep.parentNode;const W=box.clientWidth,Hh=box.clientHeight;if(!W||!Hh)return;const s=W/300;if(ep.dataset.sc===W+'x'+Hh)return;ep.dataset.sc=W+'x'+Hh;const S=(k,v)=>ep.style.setProperty(k,v,'important');S('width','300px');S('max-width','none');S('min-width','300px');S('height',(Hh/s).toFixed(1)+'px');S('max-height','none');S('right','auto');S('bottom','auto');S('left','0');S('top','0');S('transform-origin','0 0');S('transform','scale('+s.toFixed(4)+')')})}
function fitAll(){scaleAll();if(!fontsOk)return;document.querySelectorAll('.bp-t:not([data-fit]),.ep-t:not([data-fit]),.ac-t:not([data-fit])').forEach(fit)}
window.epFit=fitAll;let fontsOk=!document.fonts;if(document.fonts){document.fonts.ready.then(()=>{fontsOk=true;refit()});document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',()=>refit())}
function refit(){document.querySelectorAll('[data-fit]').forEach(e=>{e.style.fontSize='';delete e.dataset.fit});fitAll()}
new MutationObserver(()=>requestAnimationFrame(fitAll)).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('resize',()=>{document.querySelectorAll('.ep[data-sc]').forEach(e=>delete e.dataset.sc);refit()});setInterval(scaleAll,1500);
})();
/* Top story box: story -> flips to the details (times, places) -> story -> poster of a big show -> ... */
(function(){
const H4=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const BIG=/madison square|msg|barclays|radio city|beacon|td garden|fenway|gillette|mgm music hall|agganis|wang|citizens|boch|amica|ppac|providence performing|vets|ryan center|bally|stadium theatre|park theatre|carnegie|lincoln center|geffen|metropolitan opera|symphony hall|apollo|kings theatre|united palace|brooklyn paramount|terminal 5|hammerstein|emerson colonial|trinity rep|newport/i;
const STOP=/^(the|and|with|at|in|on|of|for|a|an|to|its|his|her|their|from|into|brings|returns|night|show|shows|live|new|what|expect|plays|marks|years|tour|nov|oct|dec)$/i;
let pi=0,step=0;
function region(){try{const t=(window.jtEvPool()[0]||{}).tag||'';const r=t.split(' · ')[0].replace(/^(IN|ON)\s+(THE\s+)?/i,'').toLowerCase();return r==='island'?'Jamestown':r.replace(/\b\w/g,c=>c.toUpperCase())}catch(_){return ''}}
function evs(){try{return ((window.jtEvPool&&window.jtEvPool())||[]).map(p=>p.ev).filter(Boolean)}catch(_){return[]}}
function bigList(){const E=evs();const big=E.filter(e=>BIG.test(e.venue||''));return (big.length>=4?big:E).slice(0,24)}
function fmtD(ds){const d=ds?new Date(ds+'T12:00:00'):null;return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):''}
function details(slug){const s=(typeof STORIES!=='undefined'&&STORIES.find(x=>x.slug===slug))||null;if(!s)return null;
 /* 1. a table written in the story */
 for(const b of (s.body||[])){if(typeof b==='string'&&b.startsWith('#T ')){try{const T=JSON.parse(b.slice(3));if(T.rows&&T.rows.length&&!/temp|wind|weather/i.test((T.head||[]).join(' ')))return {head:T.title||'The details',rows:T.rows.slice(0,8).map(r=>[r[0],r[1],r[2]||''])}}catch(_){}}}
 /* 2. calendar listings that match the story */
 const words=String(s.title).replace(/[^A-Za-z0-9' ]/g,' ').split(/\s+/).filter(w=>w.length>3&&!STOP.test(w));
 const E=evs();const hits=E.filter(e=>{const a=(e.artists||'').toLowerCase(),v=(e.venue||'').toLowerCase();const W=words.map(w=>w.toLowerCase().replace(/'s$/,'')).filter(w=>!v.includes(w)&&w.length>3);return W.length&&W.filter(w=>a.includes(w)).length>=Math.min(2,W.length)});
 if(hits.length){const nm=e=>String(e.artists||'').split(/\s+[|@]\s+/)[0];const row=e=>[fmtD(e.date)+(e.time?' · '+e.time:''),nm(e),e.venue||''];const used=new Set(hits.map(e=>e.date+e.artists));const rows=hits.slice(0,3).map(row);
  const wk=new Date(Date.now()+7*864e5).toLocaleDateString('en-CA',{timeZone:'America/New_York'});const v=(hits[0].venue||'').toLowerCase().replace(/[^a-z]/g,'').slice(0,10);
  const same=E.filter(e=>!used.has(e.date+e.artists)&&e.date<=wk&&v&&(e.venue||'').toLowerCase().replace(/[^a-z]/g,'').startsWith(v)).slice(0,4);
  if(same.length){rows.push(['§','Also this week at '+hits[0].venue,'']);same.forEach(e=>{used.add(e.date+e.artists);const r=row(e);r[2]='';rows.push(r)})}
  const room=14-rows.length;if(room>1){const town=E.filter(e=>!used.has(e.date+e.artists)&&e.date<=wk).slice(0,room-1);if(town.length){rows.push(['§','All over town this week','']);town.forEach(e=>rows.push(row(e)))}}
  return {head:'When and where',rows}}
 /* 3. what else is on tonight and tomorrow */
 const td=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});const tm=new Date(Date.now()+864e5).toLocaleDateString('en-CA',{timeZone:'America/New_York'});
 const near=E.filter(e=>e.date===td||e.date===tm).slice(0,8);if(!near.length)return null;
 return {head:'Still up: tonight & tomorrow',rows:near.map(e=>[(e.date===td?'Tonight':'Tomorrow')+(e.time?' · '+e.time:''),String(e.artists||'').split(/\s+[|@]\s+/)[0],e.venue||''])}}
function itnHTML(slug,title){const D=details(slug);if(!D)return null;
 return '<span class="itn-in"><span class="itn-k">The details</span><span class="itn-h">'+H4(D.head)+'</span><span class="itn-st">'+H4(title)+'</span><span class="itn-rows">'+D.rows.map(r=>r[0]==='§'?'<span class="itn-sec">'+H4(r[1])+'</span>':'<span class="itn-r"><b>'+H4(r[0])+'</b><span><i>'+H4(r[1])+'</i>'+(r[2]?'<small>'+H4(r[2])+'</small>':'')+'</span></span>').join('')+'</span><span class="itn-go">Read the full story →</span></span>'}
function layer(box,cls){let o=box.querySelector(':scope>.'+cls);if(!o){o=document.createElement('span');o.className=cls;box.appendChild(o);
 if(cls==='bpx')o.addEventListener('click',e=>{if(!box.classList.contains('bpx-on'))return;e.preventDefault();e.stopPropagation();const u=o.dataset.href;if(u&&/^https?:/.test(u))window.open(u,'_blank','noopener');else{try{go('cal')}catch(_){location.hash='cal'}}},true)}return o}
function turn(box,fn){box.style.transition='transform .33s ease-in';box.style.transform='perspective(1600px) rotateY(90deg)';
 setTimeout(()=>{fn();box.style.transition='none';box.style.transform='perspective(1600px) rotateY(-90deg)';void box.offsetWidth;setTimeout(()=>{box.style.transition='transform .33s ease-out';box.style.transform='';setTimeout(()=>{box.style.transition=''},360)},20)},340)}
function tick(){const box=document.querySelector('.cvr .cvbrk');if(!box||document.hidden||box.matches(':hover'))return;
 const slug=box.dataset.story,title=(box.querySelector('b')||{}).textContent||'';const phase=step++%4;
 if(phase===0){const h=itnHTML(slug,title);if(!h){step++;return tick()}const o=layer(box,'itn');turn(box,()=>{o.innerHTML=h;box.classList.remove('bpx-on');box.classList.add('itn-on');requestAnimationFrame(()=>{const R=o.querySelector('.itn-rows');let g=0;while(R&&R.scrollHeight>R.clientHeight+1&&g++<30){const k=R.lastElementChild;if(!k)break;k.remove();const l=R.lastElementChild;if(l&&l.classList.contains('itn-sec'))l.remove()}})})}
 else if(phase===1){turn(box,()=>box.classList.remove('itn-on'))}
 else if(phase===2){const L=bigList();if(!L.length)return;const e=L[pi++%L.length];const h=window.bigPoster&&window.bigPoster(e,region());if(!h)return;const o=layer(box,'bpx');o.innerHTML=h;o.dataset.href=e.url||'';box.classList.remove('itn-on');box.classList.add('bpx-on');requestAnimationFrame(()=>{try{window.epFit&&window.epFit()}catch(_){}})}
 else{const F=feats(box);const _t=F[0]||{},_td=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'}),_lim=new Date(Date.now()+2*864e5).toLocaleDateString('en-CA',{timeZone:'America/New_York'});const _pin=_t.until&&_t.until>=_td&&_t.until<=_lim;if(F.length>1&&!_pin){if(fi===0){oi=oi%(F.length-1)+1;fi=oi}else fi=0;const s=F[fi];turn(box,()=>{box.classList.remove('bpx-on');setStory(box,s,fi===0)})}else box.classList.remove('bpx-on')}}
let fi=0,oi=0,F0=null,TH='',TAG='';
const NOF=/crime|politic|court|police|news|housing|business|cover|streets/i;
const TLB={music:'MUSIC',stage:'ON STAGE',culture:'THE ARTS',arts:'THE ARTS',family:'FAMILY',people:'PEOPLE',food:'FOOD & DRINK',film:'FILM',outdoors:'OUTDOORS',community:'COMMUNITY',holiday:'HOLIDAY'};
function feats(box){if(F0)return F0;if(typeof STORIES==='undefined')return [];const top=box.dataset.story;TAG=(box.querySelector('.spr-tag')||{}).textContent||'';TH=[...box.classList].filter(c=>c.startsWith('th-')).join(' ');
 const td=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});
 const ok=STORIES.filter(s=>s&&s.slug&&s.title&&s.slug!==top&&!NOF.test(s.topic||'')&&!(s.until&&s.until<td));
 const ev=ok.filter(s=>s.until),rest=ok.filter(s=>!s.until);const T=STORIES.find(s=>s.slug===top);
 F0=[T||{slug:top}].concat(ev,rest).slice(0,10);return F0}
function setStory(box,s,isTop){box.dataset.story=s.slug;box.classList.remove(...[...box.classList].filter(c=>c.startsWith('th-')));if(isTop&&TH)box.classList.add(...TH.split(' '));
 const pre=TAG.split(' · ')[0]||'';const g=box.querySelector('.spr-tag');if(g)g.textContent=isTop?TAG:(pre+' · '+(TLB[String(s.topic||'').toLowerCase()]||'OUR STORY'));
 const b=box.querySelector('.cvbrk-t b'),sm=box.querySelector('.cvbrk-t small');if(b&&s.title)b.textContent=s.title;if(sm)sm.textContent=s.dek||'';
 requestAnimationFrame(()=>{try{window.epFit&&window.epFit()}catch(_){}})}
setTimeout(()=>{tick();setInterval(tick,10000)},9000);
})();
/* Business cards on the left: a wave flips them one by one into events, then back to businesses */
(function(){
const H2=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KIND=['gala','marquee','gig','blue','club','fair','gallery'];
function style(e,t){try{return (window.__epKind&&window.__epKind(e,t))||'gig'}catch(_){return 'gig'}}
function face(e,n){const t=String(e.artists||'').split(/\s+[|@]\s+/)[0].replace(/\s*\((also|rescheduled)[^)]*\)/i,'').trim();const st=style(e,t);
 const d=e.date?new Date(e.date+'T12:00:00'):null,MO=d?d.toLocaleDateString('en-US',{month:'short'}).toUpperCase():'',DY=d?d.getDate():'',DW=d?d.toLocaleDateString('en-US',{weekday:'short'}).toUpperCase():'';
 const tm=String(e.time||'').replace(/:00/g,'').replace(/\s*(am|pm)/gi,(m,x)=>' '+x.toUpperCase()).trim();
 let hh=7;for(const ch of t)hh=(hh*31+ch.charCodeAt(0))>>>0;return '<span class="fb fb-'+st+' fbv'+(n%4)+' pv'+(hh%4)+'"><span class="fb-d"><i>'+H2(MO)+'</i><b>'+DY+'</b></span><span class="fb-x"><span class="fb-t">'+H2(t)+'</span><span class="fb-v">'+H2([DW,tm,e.venue].filter(Boolean).join(' · '))+'</span></span></span>'}
function rows(){const L=document.getElementById('dirList');if(!L||!L.offsetParent)return[];const R=L.getBoundingClientRect();
 return [...L.querySelectorAll(':scope>.drow')].filter(r=>{const b=r.getBoundingClientRect();return b.height>20&&b.height<90&&b.bottom>R.top&&b.top<R.bottom})}
function flip(r,toEv,e,n){return new Promise(res=>{if(r.matches(':hover')||(r.querySelector('.dd')&&!r.querySelector('.dd').hidden)){res();return}
 r.style.transition='transform .26s ease-in';r.style.transform='perspective(700px) rotateX(90deg)';
 setTimeout(()=>{if(toEv){let f=r.querySelector(':scope>.fb');if(f)f.remove();r.insertAdjacentHTML('beforeend',face(e,n));f=r.querySelector(':scope>.fb');f.dataset.href=e.url||'';r.classList.add('evf')}else{r.classList.remove('evf');const f=r.querySelector(':scope>.fb');if(f)f.remove()}
  r.style.transition='none';r.style.transform='perspective(700px) rotateX(-90deg)';
  void r.offsetWidth;setTimeout(()=>{r.style.transition='transform .26s ease-out';r.style.transform='';setTimeout(()=>{r.style.transition='';res()},280)},20)},260)})}
const wait=ms=>new Promise(r=>setTimeout(r,ms));let k=0;
async function loop(){for(;;){await wait(2500);if(document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches)continue;
 const P=((window.jtEvPool&&window.jtEvPool())||[]).map(p=>p.ev).filter(Boolean);const R=rows();if(!P.length||!R.length)continue;
 for(let i=0;i<R.length;i++){await flip(R[i],true,P[(k+i)%P.length],i);await wait(110)}k+=R.length;
 await wait(4500);
 const B=[...document.querySelectorAll('#dirList>.drow.evf')];for(const r of B){await flip(r,false);await wait(110)}
 await wait(700);const D=document.getElementById('dirList');if(D&&!D.matches(':hover')&&D.scrollHeight>D.clientHeight+10){const end=D.scrollTop+D.clientHeight>=D.scrollHeight-5;D.scrollTo({top:end?0:D.scrollTop+D.clientHeight-20,behavior:'smooth'})}}}
document.addEventListener('click',e=>{const f=e.target.closest&&e.target.closest('#dirList .drow.evf>.fb');if(!f)return;e.preventDefault();e.stopPropagation();const u=f.dataset.href;if(u&&/^https?:/.test(u))window.open(u,'_blank','noopener');else{try{go('cal')}catch(_){location.hash='cal'}}},true);
setTimeout(loop,2000);
})();
/* Yellow cover lines: a fresh set of our written stories every minute */
(function(){
const H3=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TL={music:'Music',stage:'On stage',culture:'Culture',family:'Family',people:'People',food:'Food',arts:'Arts',film:'Film',outdoors:'Outdoors',community:'Community',holiday:'Holiday'};
const NO=/crime|politic|court|police|news|housing|business|cover|streets/i;
let pos=0,last=0;
function pool(){try{if(typeof STORIES==='undefined')return[];const td=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});
 return STORIES.filter(s=>s&&s.slug&&s.title&&!NO.test(s.topic||'')&&!(s.until&&s.until<td))}catch(_){return[]}}
function rotate(){const L=document.querySelector('.nat-l');if(!L||document.hidden||L.matches(':hover'))return;
 const btns=[...L.querySelectorAll(':scope>button')];const keep=btns.filter(b=>b.classList.contains('natbox'));const rest=btns.filter(b=>!b.classList.contains('natbox'));if(!rest.length)return;
 const P=pool();if(P.length<=rest.length)return;const skip=new Set(keep.map(b=>b.dataset.story));
 const next=[];let guard=0;while(next.length<rest.length&&guard++<P.length*2){const s=P[pos++%P.length];if(!skip.has(s.slug)&&!next.includes(s))next.push(s)}
 L.classList.add('nl-fade');
 setTimeout(()=>{rest.forEach((b,i)=>{const s=next[i];if(!s)return;b.dataset.story=s.slug;b.className='';const tag=TL[String(s.topic||'').toLowerCase()]||'';b.innerHTML=(tag?'<span class="cvtag">'+H3(tag)+'</span>':'')+H3(s.title)});
  L.classList.remove('nl-fade');bar(L)},450)}
function bar(L){let b=L.parentNode.querySelector(':scope>.nl-bar');if(!b){b=document.createElement('div');b.className='nl-bar';L.parentNode.insertBefore(b,L)}b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
setInterval(()=>{const L=document.querySelector('.nat-l');if(L&&!L.parentNode.querySelector(':scope>.nl-bar'))bar(L)},2000);
setInterval(rotate,60000);
})();
/* Poster + facts rotators: the box under the cover (all sites) and the cover itself (where enabled) */
(function(){
const H5=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const BIG=/madison square|msg|barclays|radio city|beacon|td garden|fenway|gillette|mgm music hall|agganis|wang|citizens|boch|amica|ppac|providence performing|vets|ryan center|bally|stadium theatre|park theatre|carnegie|lincoln center|geffen|metropolitan opera|symphony hall|apollo|kings theatre|united palace|brooklyn paramount|terminal 5|hammerstein|emerson colonial|trinity rep|narragansett caf|arts center|recreation center|library/i;
function region(){try{const t=(window.jtEvPool()[0]||{}).tag||'';const r=t.split(' · ')[0].replace(/^(IN|ON)\s+(THE\s+)?/i,'').toLowerCase();return r==='island'?'Jamestown':r.replace(/\b\w/g,c=>c.toUpperCase())}catch(_){return ''}}
function evs(){try{return ((window.jtEvPool&&window.jtEvPool())||[]).map(p=>p.ev).filter(Boolean)}catch(_){return[]}}
window.factsCard=function(e){const d=e.date?new Date(e.date+'T12:00:00'):null;
 const DW=d?d.toLocaleDateString('en-US',{weekday:'long'}):'',MON=d?d.toLocaleDateString('en-US',{month:'long'}):'',DY=d?d.getDate():'';
 const rows=[['When',[DW+(MON?', '+MON+' '+DY:''),e.time].filter(Boolean).join(' · ')],['Where',e.venue||''],['Address',String(e.address||'').replace(/,?\s*\d{5}(-\d{4})?\s*$/,'')],['Doors / hours',e.hours||''],['Tickets',e.price||''],['Ages',e.ages||'']].filter(r=>r[1]);
 const t=String(e.artists||'').split(/\s+[|@]\s+/)[0];
 return '<span class="fc"><span class="fc-k">The lowdown</span><span class="fc-t">'+H5(t)+'</span><span class="fc-big"><b>'+H5(d?d.toLocaleDateString('en-US',{month:'short'}).toUpperCase():'')+'</b><i>'+DY+'</i><small>'+H5(e.time||'')+'</small></span><span class="fc-rows">'+rows.map(r=>'<span class="fc-r"><em>'+H5(r[0])+'</em><span>'+H5(r[1])+'</span></span>').join('')+'</span>'+(e.blurb?'<span class="fc-b">'+H5(e.blurb)+'</span>':'')+'<span class="fc-go">'+(e.url?'Tickets &amp; info →':'See the calendar →')+'</span></span>'};
function turn(el,fn){el.style.transition='transform .34s ease-in';el.style.transform='perspective(1600px) rotateY(90deg)';
 setTimeout(()=>{fn();el.style.transition='none';el.style.transform='perspective(1600px) rotateY(-90deg)';requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.transition='transform .34s ease-out';el.style.transform='';setTimeout(()=>{el.style.transition=''},380)}))},350)}
function rotator(getHost,pick,ms,start,opts){let i=start||0,face=0,cur=null;
 const host=()=>{const h=getHost();if(!h)return null;let o=h.querySelector(':scope>.rot');if(!o){o=document.createElement('span');o.className='rot';h.appendChild(o);h.classList.add('has-rot');
   o.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();const u=o.dataset.href;if(u&&/^https?:/.test(u))window.open(u,'_blank','noopener');else{try{go('cal')}catch(_){location.hash='cal'}}},true)}return o};
 const show=(o,first)=>{const L=pick();if(!L.length)return;
  if(face===0&&(i%4===2)&&!(opts&&opts.noweek)){const wk=window.weekPoster&&window.weekPoster(region(),L);if(wk){i++;const put=()=>{o.innerHTML=wk;o.dataset.href='';o.dataset.face='k'};first?put():turn(o,put);return}}
  if(face===0&&opts&&opts.worship&&(i%5===4)){const w=window.worshipPoster&&window.worshipPoster(region());if(w){i++;const put=()=>{o.innerHTML=w;o.dataset.href='';o.dataset.face='w'};first?put():turn(o,put);return}}
  if(face===0){cur=L[i++%L.length];const h=window.bigPoster&&window.bigPoster(cur,region());if(!h)return;const put=()=>{o.innerHTML=h;o.dataset.href=cur.url||'';o.dataset.face='p';requestAnimationFrame(()=>{try{window.epFit&&window.epFit()}catch(_){}})};first?put():turn(o,put);face=1}
  else{const put=()=>{o.innerHTML=window.factsCard(cur);o.dataset.face='f'};turn(o,put);face=0}};
 let started=false;const kick=setInterval(()=>{if(started){clearInterval(kick);return}const o=host();if(o&&pick().length){started=true;show(o,true);clearInterval(kick)}},400);
 setInterval(()=>{const o=host();if(!o)return;if(!started){started=true;show(o,true);return}if(document.hidden||o.matches(':hover'))return;show(o,false)},ms)}
/* the box under the cover: every show, poster then facts */
rotator(()=>{const b=document.querySelector('.cvr .pbx');if(b)b._busy=true;return b},()=>evs(),8000,window.EP_COVER_POSTERS?7:0,{worship:1,noweek:!!window.EP_COVER_POSTERS});
/* the cover itself becomes a poster rotator when the page opts in */
if(window.EP_COVER_POSTERS)rotator(()=>document.querySelector('.cvr .cimg'),()=>{const E=evs();const big=E.filter(e=>BIG.test(e.venue||''));return big.length>=3?big:E},9000);
})();
/* Variety: shuffle the event pool each visit, spread across venues and kinds, so the same few shows don't loop */
window.epMix=function(L){try{
 if(window.EP_GOTHAM){const BIGV=/climate pledge|wamu|paramount|moore|5th avenue|mccaw|benaroya|neptune|showbox|el corazon|funhouse|substation|chop suey|clock-out|barboza|neumos|sunset tavern|tractor|crocodile|central saloon|blue moon|conor byrne|nectar|q nightclub|vera project|madame lou|belltown yacht|orient express|darrell|monkey pub|lo-fi|high dive|skylark|kremwerk|re-bar|baba yaga|corson|cannonball|triple door|royal room|egan|jazz alley|town hall/i,T1=/climate pledge|wamu|paramount|moore|showbox sodo|lumen field|t-mobile park|tacoma dome/i,HARD=/^(metal|punk|goth|rock|hip-hop|electronic|indie|r&b|jazz|latin)$/i,SOFT=/family|kids|magic hour|student|storytime|sing-?along|santa|godspell|children|toddler|school/i;
  const seed=window.__epSeed||(window.__epSeed=Math.floor(Math.random()*1e9));const h=s=>{let v=seed>>>0;for(const c of s)v=Math.imul(v^c.charCodeAt(0),2654435761)>>>0;return v};
  const nm=x=>String((x.ev&&x.ev.artists)||x.bigText||'').toLowerCase().split(/\s+[-–—:|@]\s+|\s+w\/\s+|\s*\(/)[0].replace(/[^a-z0-9 ]/g,'').trim();
  const seen=new Set(),hot=[],top=[],rest=[];
  L.slice().sort((a,b)=>String(a.ev.date).localeCompare(String(b.ev.date))).forEach(x=>{const e=x.ev;if(!e)return;const t=String(e.artists||''),v=String(e.venue||'');if(SOFT.test(t+' '+v)||/^(family|festival|other|community|worship|support|sports)$/i.test(e.genre||''))return;if(!BIGV.test(v)&&!HARD.test(e.genre||''))return;const k=nm(x),k2=String(e.venue||'').toLowerCase()+'|'+e.date;if(!k||seen.has(k)||seen.has(k2))return;seen.add(k);seen.add(k2);x.tag='SEATTLE AFTER DARK · '+String(x.tag||'').split(' · ').pop();(e.hot?hot:T1.test(v)?top:rest).push(x)});
  const LOUD=x=>/^(rock|metal|punk|goth|hardcore|industrial|electronic|indie|live|hip-hop)$/i.test((x.ev&&x.ev.genre)||'')?1:0;rest.sort((a,b)=>LOUD(b)-LOUD(a)||h(nm(a))-h(nm(b)));top.sort((a,b)=>LOUD(b)-LOUD(a));const out=hot.slice();let i=0,j=0;while(i<top.length||j<rest.length){if(i<top.length)out.push(top[i++]);for(let n=0;n<2&&j<rest.length;n++)out.push(rest[j++])}
  if(out.length>=4)return out}
 const seed=window.__epSeed||(window.__epSeed=Math.floor(Math.random()*1e9));
 const nm=x=>String((x.ev&&x.ev.artists)||x.bigText||x.name||'').toLowerCase().split(/\s+[-–—:|@]\s+|\s*\(/)[0].replace(/[^a-z0-9 ]/g,'').trim();
 const DULL=/pantry|thrift|rehearsal|appointment|\bhours\b|donation|office hours|support group|meeting\b|teen center/i;
 const seen=new Set(),u=[];
 L.slice().sort((a,b)=>String((a.ev&&a.ev.date)||'').localeCompare(String((b.ev&&b.ev.date)||''))).forEach(x=>{const k=nm(x);if(!k||seen.has(k)||(x.ev&&/^(support|worship|live|rock|indie|jazz|pop|electronic|folk|r&b|latin|metal|hip-hop|punk|experimental|world|goth|country|classical|blues|soul|reggae|funk)$/i.test(x.ev.genre||'')||(x.ev&&window.__epKind&&/^(gala|gig|blue|club)$/.test(window.__epKind(x.ev,String(x.ev.artists||'')))))||/anonymous|al-anon|recovery/i.test((x.ev&&x.ev.artists)||x.bigText||'')||DULL.test((x.ev&&x.ev.artists)||x.bigText||''))return;seen.add(k);u.push(x)});
 const h=s=>{let v=seed>>>0;for(const c of s)v=Math.imul(v^c.charCodeAt(0),2654435761)>>>0;return v};
 const r=(u.length?u:L).slice().sort((a,b)=>h(nm(a))-h(nm(b)));
 const by=new Map();r.forEach(x=>{const k=((x.ev&&x.ev.venue)||x.name||'').toLowerCase();if(!by.has(k))by.set(k,[]);by.get(k).push(x)});
 const out=[];let more=true;while(more){more=false;for(const q of by.values()){if(q.length){out.push(q.shift());more=true}}}return out}catch(_){return L}};
/* Story art: every story gets a matching artwork that slowly moves (reader header + story cards) */
(function(){
const coast=()=>!!window.EP_COAST;
function pick(s){const x=((s.title||'')+' '+(s.dek||'')+' '+(s.topic||'')).toLowerCase();const c=coast()&&Math.random()<.5;let k;
 const ti=(s.title||'').toLowerCase();if(/\bmass\b|worship|vespers|hymn|prayer|church service|sunday service/.test(ti)&&!/parade|halloween|costume|fair|festival|party|concert/.test(x))k=c?'church2':'church';
 else if(/symphon|orchestra|philharmon|opera|ballet|nutcracker|choral|chorus|messiah|quartet|chamber|recital|baroque|classical/.test(x))k=c?'gala2':'gala';
 else if(/jazz|blues|swing|sax/.test(x))k=c?'jazz2':'jazz';
 else if(/theat|broadway|musical|comed|play\b|stage|carol|much ado|cabaret/.test(s.topic==='stage'?'stage':x))k=c?'marquee2':'marquee';
 else if(/\bdj\b|dance party|nightclub|nightlife|club night/.test(x))k=c?'club2':'club';
 else if(/museum|gallery|exhibit|art\b|arts center|paint|photograph|portrait|print|sculpt|film|screening/.test(x))k=c?'gallery2':'gallery';
 else if(/parade|fair|festival|holiday|santa|halloween|pumpkin|lantern|family|kids|library|teddy|thanksgiving|tree|market|stroll/.test(x))k=c?'fair2':'fair';
 else if(/music|band|rock|concert|tour|show|live|cafe|café/.test(x)||s.topic==='music')k=c?'gig2':'gig';
 else k=coast()?['wharf','week2','bridge'][Math.floor(Math.random()*3)]:'gala';
 return 'img/posters/'+k+'.jpg'}
const seen=new WeakSet();const esc3=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function dress(){return;/* owner: no auto artwork in stories; only art he supplies (story img) */
 document.querySelectorAll('article.reader').forEach(a=>{if(a.querySelector(':scope>.rart'))return;let cur='';try{cur=STATE.story}catch(_){}const s=STORIES.find(x=>x.slug===cur);if(!s)return;
  const u=pick(s);const d=document.createElement('div');d.className='rart';d.style.setProperty('--art','url('+u+')');const key=u.replace(/^.*\/|\.jpg$/g,'');const T=String(s.title).split(/:\s|\s[–—-]\s/)[0];d.innerHTML='<span class="rart-p r2"></span><span class="rart-p rp-'+key.replace(/2$/,'')+(/2$/.test(key)?' rp-alt':'')+'"><span class="rp-k">'+esc3((typeof tl==='function'?tl(s.topic):s.topic)||'Story')+'</span><span class="rp-t">'+esc3(T)+'</span></span>';d.setAttribute('aria-hidden','true');const k=a.querySelector('.kick');a.insertBefore(d,k||a.firstChild.nextSibling)});
 document.querySelectorAll('.sgrid .sc[data-story],.hll a,.sea-g button[data-story]').forEach(b=>{if(seen.has(b))return;const s=STORIES.find(x=>x.slug===b.dataset.story);if(!s)return;seen.add(b);b.classList.add('has-art');b.style.setProperty('--art','url('+pick(s)+')')})}
new MutationObserver(()=>requestAnimationFrame(dress)).observe(document.documentElement,{childList:true,subtree:true});
})();
/* Address bar and tab title follow the story being read; each story counts as its own page in Analytics */
(function(){let last=null;setInterval(()=>{if(!window.__epT0)window.__epT0=document.title;let s='';try{if(window.pendingArchiveStory&&STATE.view==='front')return;if(STATE.view==='read'&&STATE.story&&typeof STORIES!=='undefined'&&(window.ALL_STORIES||STORIES).some(x=>x.slug===STATE.story))s=STATE.story}catch(_){return}
 if(s===last)return;last=s;
 const q=new URLSearchParams(location.search);q.delete('story');const qs=q.toString();const want=(s?'/s/'+s+'/':'/')+(qs?'?'+qs:'');if(location.pathname+location.search!==want){try{history.replaceState(history.state,'',want+location.hash)}catch(_){}}
 const st=s&&(window.ALL_STORIES||STORIES).find(x=>x.slug===s);document.title=st?st.title+' | '+window.__epT0:window.__epT0;
 try{if(s&&typeof gtag==='function')gtag('event','page_view',{page_title:document.title,page_location:location.href})}catch(_){}},700)})();
/* Browser back arrow: every tab or story a reader opens gets its own history step, and returning restores the screen and scroll position. */
(function wait(n){
if(!window.history||!history.pushState)return;
if(typeof STATE==='undefined'||typeof render!=='function'){if(n<200)setTimeout(()=>wait(n+1),50);return}
const share=!!document.querySelector('base[href="/"]');
let touched=0,y=window.scrollY,busy=false;
try{history.scrollRestoration='manual'}catch(_){}
['pointerdown','touchstart','keydown'].forEach(t=>addEventListener(t,()=>{touched=Date.now();y=window.scrollY},{capture:true,passive:true}));
addEventListener('scroll',()=>{y=window.scrollY},{passive:true});
const key=()=>STATE.view==='read'?'read:'+STATE.story:STATE.view;
const snap=top=>({ep:1,view:STATE.view,story:STATE.story,prev:STATE.prev,y:top||0});
const addr=()=>{const q=new URLSearchParams(location.search);q.delete('story');const s=STATE.view==='read'&&STATE.story?STATE.story:'';
 if(s&&!share)q.set('story',s);const qs=q.toString();return (s&&share?'/s/'+s+'/':'/')+(qs?'?'+qs:'')};
let cur=key();
const scrollBack=top=>{const to=()=>scrollTo({top,behavior:'instant'});requestAnimationFrame(to);setTimeout(to,250)};
const restore=st=>{busy=true;STATE.view=st.view;STATE.story=st.story;STATE.prev=st.prev;try{render()}finally{busy=false}cur=key();y=st.y||0;scrollBack(y)};
const sync=()=>{if(busy)return;const k=key();if(k===cur)return;cur=k;
 try{if(Date.now()-touched<1500){if(history.state&&history.state.ep)history.replaceState({...history.state,y},'');history.pushState(snap(),'',addr())}
 else history.replaceState(snap(),'',addr())}catch(_){}};
const draw=render;render=function(){const r=draw.apply(this,arguments);sync();return r};
addEventListener('popstate',e=>{if(e.state&&e.state.ep)restore(e.state)});
/* Coming back from another site reloads the page: put the reader back on the screen they left. */
const was=history.state;
if(was&&was.ep&&(was.view!=='read'||(window.ALL_STORIES||STORIES).some(s=>s.slug===was.story))&&(was.view!==STATE.view||was.story!==STATE.story))restore(was);
else{try{history.replaceState(snap(window.scrollY),'')}catch(_){}}
})(0);

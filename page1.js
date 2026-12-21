/* Page one is the Music page (owner, Dec 21, 2026): the 10-song player, Today's Featured Band, Seattle Bands, the Seattle Music Directory, Seattle Music News, then the Seattle Music Calendar (music only).
   News, business listings and tech companies live on their own pages. Everything runs in the reader's browser: no scheduled task. */
(()=>{'use strict';
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=document.documentElement,S={d:'week',dt:'',q:'',a:'',n:7,m:8};let events=null;
const view=()=>{try{return STATE.view}catch(_){return''}};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date());
const plus=(d,n)=>{const x=new Date(d+'T12:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const long=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const clock=t=>{const m=/(\d{1,2})(?::(\d\d))?\s*([ap])/i.exec(t||'');return m?(+m[1]%12+(m[3].toLowerCase()==='p'?12:0))*60+(+m[2]||0):2000};
const NOT=/\b(drag|queer\w*|lgbt\w*|pride|dj|bingo|trivia|quiz|karaoke)\b/i;
const flat=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['‘’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()});
/* the big concerts and music festivals on the Major Events page belong in the music calendar too */
const major=d=>(d.events||[]).filter(e=>/^(concert|festival)$/i.test(e.event_type||'')&&!/cancel/i.test(e.ticket_status||'')).flatMap(e=>(e.performance_dates&&e.performance_dates.length?e.performance_dates:[e.event_start]).map(x=>{
 const [d,t]=String(x).split('T'),h=t?+t.slice(0,2):0;return{date:d,time:t?(h%12||12)+':'+t.slice(3,5)+(h<12?' AM':' PM'):'',artists:e.event_name,venue:e.venue,hood:String(e.actual_city_state||'').replace(/, WA$/,''),genre:'live',url:e.primary_ticket_url||e.official_event_url}}));
function load(){
 return events||(events=Promise.all([get('/data/cal.json'),get('/data/major-events.json').then(major).catch(()=>[])]).then(([d,big])=>{const own=(d.events||[]).filter(e=>e.artists&&window.MUSIC27(e)&&e.reported_status!=='EventCancelled'&&!NOT.test(e.artists));
  const has=x=>own.some(e=>e.date===x.date&&(flat(e.artists).includes(flat(x.artists))||flat(x.artists).includes(flat(e.artists))));
  return own.concat(big.filter(x=>!has(x))).sort((a,b)=>a.date.localeCompare(b.date)||clock(a.time)-clock(b.time)||String(a.venue).localeCompare(b.venue))}).catch(e=>{events=null;throw e}));
}
function range(){const t=today();if(S.dt)return[S.dt,S.dt];if(S.d==='tonight')return[t,t];if(S.d==='tomorrow')return[plus(t,1),plus(t,1)];
 if(S.d==='weekend'){const w=new Date(t+'T12:00Z').getUTCDay(),f=w===0?t:w===6?t:plus(t,5-w);return[f,w===0?t:plus(f,w===6?1:2)]}
 return[t,S.d==='week'?plus(t,6):'9999']}
function list(){
 const P=document.getElementById('page1');if(!P)return;const out=P.querySelector('.p1-list');
 load().then(all=>{
  if(!out.isConnected)return;const q=flat(S.q),w=q.split(' '),t=today();let[a,b]=range();if((q||S.a)&&!S.dt&&S.d==='week'){a=t;b='9999'}
  const L=all.filter(e=>e.date>=a&&e.date<=b&&(!S.a||e.hood===S.a)&&(!q||(h=>w.every(x=>h.includes(x)))(flat([e.artists,e.venue,e.hood].join(' '))))),days=[...new Set(L.map(e=>e.date))];
  out.innerHTML=days.slice(0,S.n).map(d=>'<section><h3>'+E(long(d))+'</h3><ul>'+L.filter(e=>e.date===d).map(e=>'<li><span class="p1-t">'+E(e.time||'')+'</span><span><b>'+E(e.artists)+'</b><span class="p1-v">'+E([e.venue,e.hood,e.price,e.ages].filter(x=>x&&!/^(tba|tbd|varies|see site|paid|n\/a|not (announced|stated|specified|listed))$/i.test(x)).join(' · '))+'</span></span>'+(/^https?:\/\//.test(e.url||'')?'<a href="'+E(e.url)+'" target="_blank" rel="noopener">Event details</a>':'')+'</li>').join('')+'</ul></section>').join('')||'<p>No shows listed for that. Try All Upcoming.</p>';
  P.querySelector('[data-a=more]').hidden=days.length<=S.n;
  const s=P.querySelector('.p1-gigs select');if(s.options.length<2){s.insertAdjacentHTML('beforeend',[...new Set(all.filter(e=>e.date>=t).map(e=>e.hood).filter(Boolean))].sort((x,y)=>x.localeCompare(y)).map(x=>'<option>'+E(x)+'</option>').join(''));s.value=S.a}
 }).catch(()=>{out.innerHTML='<p>The show list did not load. Reload the page to try again.</p>'});
}
/* Seattle Music News: the site's own Seattle-area music stories, newest first, headlines in plain rows */
const PAGES=[{date:'2026-12-16',title:'THEM Return to Seattle on January 8 With New Songs',url:'/them/',until:'2027-01-08'}];
function news(){
 const P=document.getElementById('page1');if(!P)return;let A=[];try{A=STORIES.slice()}catch(_){}
 const t=today(),L=A.filter(s=>s&&s.title&&s.slug&&(s.topic==='music'||s.music===true)&&!/^nat-/.test(s.slug)&&s.photo&&s.photo.src).concat(PAGES).filter(s=>!s.until||s.until>=t).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 const box=P.querySelector('.p1-news');box.hidden=!L.length;
 box.querySelector('ul').innerHTML=L.slice(0,S.m).map(s=>'<li><span class="p1-t">'+E(s.date?new Date(s.date+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'')+'</span><a '+(s.url?'href="'+E(s.url)+'"':'href="?story='+encodeURIComponent(s.slug)+'" data-story="'+E(s.slug)+'"')+'>'+E(s.title)+'</a></li>').join('');
 box.querySelector('[data-a=news]').hidden=L.length<=S.m;
}
/* Today's Featured Band: one line with a small player (owner, Dec 21, 2026). Each band with songs gets one day, in a shuffled order that goes
   through the whole list before anyone comes up again. Nothing is kept: the next day it is the next band. */
function featured(P){
 const box=P.querySelector('.p1-today');if(!box||!window.BANDS27)return;
 BANDS27.ready().then(()=>{
  const L=BANDS27.list().filter(b=>BANDS27.clip(b.k)),n=L.length;if(!n)return;const day=Math.floor(Date.parse(today()+'T00:00Z')/864e5),r=Math.floor(day/n);
  const h=s=>{let x=2166136261;for(const c of s)x=Math.imul(x^c.charCodeAt(0),16777619);x^=x>>>15;return Math.imul(x,2246822519)>>>0};
  const b=L.map(b=>[h(r+b.k),b]).sort((a,c)=>a[0]-c[0]||a[1].k.localeCompare(c[1].k))[day%n][1],id=BANDS27.clip(b.k);
  return fetch('https://itunes.apple.com/lookup?country=US&entity=song&limit=20&id='+id).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{
   const T=(j.results||[]).filter(x=>x.wrapperType==='track'&&x.artistId===id&&/^https:\/\/[^/]+\.apple\.com\//.test(x.previewUrl||''));if(!T.length||!box.isConnected)return;
   box.innerHTML='<span>Today’s Featured Band: <a href="'+E(b.url)+'" target="_blank" rel="noopener">'+E(b.name)+'</a></span><audio controls preload="none" aria-label="Songs by '+E(b.name)+'"></audio><small>Clips from Apple Music</small>';
   const a=box.querySelector('audio');let i=0;a.src=T[0].previewUrl;a.addEventListener('ended',()=>{if(++i<T.length){a.src=T[i].previewUrl;a.play().catch(()=>{})}else{i=0;a.src=T[0].previewUrl}});box.hidden=false;
  })}).catch(()=>{});
}
/* the Bands, News and Directory buttons go to their place on this page: nothing is on two pages */
function jump(){const s=window.P1JUMP,x=s&&document.querySelector(s);if(!x)return;window.P1JUMP='';const at=()=>{const n=document.getElementById('nav'),y=x.getBoundingClientRect().top+scrollY,f=n&&/fixed|sticky/.test(getComputedStyle(n).position)?n.offsetHeight:0;scrollTo({top:y-f-12,behavior:'instant'})};at();setTimeout(at,350)}
function build(){
 const P=document.createElement('div');P.id='page1';
 P.innerHTML='<div class="p1-player"></div><div class="p1-today" hidden></div><div id="bandsHost"></div><div id="dirHost"></div><section class="p1-news" aria-labelledby="p1n"><h2 id="p1n">Seattle Music News</h2><ul></ul><button type="button" data-a="news" hidden>Show More News</button></section><section class="p1-gigs" aria-labelledby="p1h"><h2 id="p1h">Seattle Music Calendar</h2>'+
  '<div class="p1-bar" role="group" aria-label="Date">'+[['tonight','Tonight'],['tomorrow','Tomorrow'],['weekend','This Weekend'],['week','Next 7 Days'],['all','All Upcoming']].map(([k,t])=>'<button type="button" data-d="'+k+'" aria-pressed="'+(!S.dt&&S.d===k)+'">'+t+'</button>').join('')+'</div>'+
  '<div class="p1-bar p1-f"><label>Pick a date<input type="date" min="'+today()+'" value="'+E(S.dt)+'"></label><label>Neighborhood or town<select><option value="">All</option></select></label><label>Search<input type="search" placeholder="Band, venue or neighborhood" value="'+E(S.q)+'" autocomplete="off"></label></div>'+
  '<div class="p1-list"><p>Loading shows…</p></div><button type="button" data-a="more" hidden>Show More Days</button> <button type="button" data-a="cal">Other Events</button></section>';
 const date=P.querySelector('input[type=date]'),q=P.querySelector('input[type=search]');let t=0;
 const press=()=>P.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(!S.dt&&x.dataset.d===S.d)));
 date.addEventListener('change',()=>{S.dt=date.value;S.n=7;press();list()});
 q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{S.q=q.value;S.n=7;list()},120)});
 P.querySelector('select').addEventListener('change',e=>{S.a=e.target.value;S.n=7;list()});
 /* the site's own story reader opens it; without this the browser also loads the address and Back needs two presses */
 P.querySelector('.p1-news').addEventListener('click',e=>{const a=e.target.closest('a[data-story]');if(a&&!(e.metaKey||e.ctrlKey||e.shiftKey||e.button))e.preventDefault()});
 P.querySelector('[data-a=news]').addEventListener('click',()=>{S.m+=10;news()});
 P.querySelector('.p1-gigs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.d){S.d=b.dataset.d;S.dt='';date.value='';S.n=7;press();list()}
  else if(b.dataset.a==='more'){S.n+=14;list()}
  else if(b.dataset.a==='cal'){const c=[...document.querySelectorAll('#nav .nb27')].find(x=>x.dataset.k==='calendar');if(c)c.click();else go('cal')}});
 return P;
}
function sync(){
 const on=view()==='front';let P=document.getElementById('page1');
 if(on){R.setAttribute('data-p1','');const v=document.getElementById('view');if(!v)return;
  if(!P){P=build();v.parentNode.insertBefore(P,v);if(window.BANDS27)BANDS27.mount();if(window.DIR27)DIR27.mount(document.getElementById('dirHost'));news();list();featured(P)}
  else if(P.parentNode!==v.parentNode||P.nextElementSibling!==v){/* keep it first in the column */if(P.parentNode!==v.parentNode)v.parentNode.insertBefore(P,v)}
  const host=P.querySelector('.p1-player');if(window.PLAYER27&&!host.firstChild)PLAYER27.place(host);jump();
 }else if(R.hasAttribute('data-p1')){R.removeAttribute('data-p1');if(window.PLAYER27)PLAYER27.place(null);if(P)P.remove();/* the next page opens at its top */scrollTo(0,0)}
}
/* the player is moved out before the router redraws, and everything follows the page on screen */
const v=document.getElementById('view');if(v)new MutationObserver(sync).observe(v,{childList:true});
setInterval(sync,300);sync();addEventListener('load',sync);
})();

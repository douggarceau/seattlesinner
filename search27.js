/* Site search (owner, Dec 21, 2026: "search box doesnt work"). One search for the whole site: bands and music links, stories, shows and events,
   businesses, places to visit, crime and police news, and the site's own pages. The box in the menu shows the best answers as you type;
   Enter opens the full results page (/#search=words). Everything runs in the reader's browser from files the site already has: no scheduled task. */
(()=>{'use strict';
const E=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const flat=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const key=s=>flat(s).replace(/^the /,'').replace(/ /g,'');
const web=u=>/^https?:\/\/[^\s]+$/i.test(String(u||'').trim());
const STOP=/^(the|a|an|and|of|in|at|on|for|to|is|with)$/;
/* the calendar's own listing rule (index.html) */
const SKIP=/\b(drag|queer\w*|lgbt\w*|pride|lesbian|transgender|bisexual|boylesque)\b/i;
const words=t=>{const w=flat(t).split(' ').filter(Boolean),k=w.filter(x=>!STOP.test(x));return k.length?k:w};
const pacific=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date());
const day=(d,y)=>{const x=new Date(String(d).slice(0,10)+'T12:00');return isNaN(x)?'':x.toLocaleDateString('en-US',y?{month:'short',day:'numeric',year:'numeric'}:{weekday:'short',month:'short',day:'numeric'})};
const D={cal:[],crime:[],police:[],arch:[],places:[],biz:[],big:[]};let started=null,done=false;
const PAGES=[['Front Page','front'],['Music','','/?section=music','shows concerts live music tonight'],['Seattle Bands','bands','','band list artists musicians directory'],['Calendar','','/?section=calendar','events today tonight weekend things to do activities'],['Crime Watch','crime','','police 911 calls map scanner shootings robberies'],['Seattle Crime Database','','/?go=crime&find=all','crime records reports arrests search 2008'],['Politics','politics','','city council mayor government'],['Tech','','/?section=tech','technology ai companies'],['Entertainment','ent','','film theater arts food nightlife'],['Visit Seattle','visit','','tourist parks museums beaches ferries hotels'],['Major Events and Tickets','','/major-events/','concert tickets conventions on sale festivals'],['What We Cover','','/what-we-cover/','categories'],['All Stories','','/s/','archive news'],['Business Directory','dir','','businesses shops restaurants services'],['Privacy and Contact','privacy','','contact publisher standards']];
function load(){
 if(started)return started;
 const get=(n,f)=>fetch('/data/'+n+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{f(d);changed()});
 return started=Promise.allSettled([
  window.BANDS27?BANDS27.ready().then(changed):0,
  get('cal',d=>{const t=pacific(),seen=new Set();D.cal=(d.events||[]).filter(e=>{const k=[e.date,e.time,e.venue,e.artists].join('|');return e.date>=t&&e.artists&&e.reported_status!=='EventCancelled'&&!SKIP.test(e.artists+' '+(e.title||''))&&!seen.has(k)&&seen.add(k)}).sort((a,b)=>a.date.localeCompare(b.date))}),
  get('directory',d=>{const s=new Set();D.biz=(d.items||[]).filter(x=>{const i=x.alsoListedAs||x.i;return !s.has(i)&&s.add(i)})}),
  get('visit',d=>{D.places=(d.sections||[]).flatMap(s=>(s.items||[]).map(i=>Object.assign({sec:s.title},i)))}),
  get('crime',d=>{D.crime=(d.items||[]).filter(c=>web(c.url))}),
  get('crime-watch',d=>{D.police=(d.statements||[])}),
  get('archive',d=>{D.arch=Array.isArray(d)?d:(d.items||d.stories||[])}),
  get('major-events',d=>{D.big=(d.events||[]).filter(e=>(e.event_end||e.event_start||'')>=pacific())})
 ]).then(r=>{done=true;if(r.some(x=>x.status==='rejected'))started=null;changed()});
}
/* robbery also finds robbed and robber; tattoos finds tattoo */
const stem=w=>{const z=w.replace(/(eries|ery|ies|ers|ing|ed|er|es|s|y)$/,'');return z.length>3&&z!==w?z:''};
/* every word must be there. Name beats description; the exact name beats everything. */
function score(q,name,rest){
 const n=' '+flat(name)+' ',b=' '+flat(rest)+' ';let s=0;q.miss=0;
 for(const w of q.w){const p=' '+w;if(n.includes(p+' '))s+=12;else if(n.includes(p))s+=9;else if(w.length>3&&n.includes(w))s+=6;else if(b.includes(p))s+=w.length<3?1:2;else if(w.length>4&&b.includes(w))s+=1;else{const z=stem(w);if(z&&n.includes(' '+z))s+=5;else if(z&&b.includes(' '+z))s+=1;else if(q.part){q.miss=(q.miss||0)+1;continue}else{s=-1;break}}}
 if(q.part){const hitN=q.w.length-q.miss;return q.miss&&s>=(q.w.length>2?12:9)&&hitN>=(q.w.length>2?2:1)?s:0}
 const k=key(name);
 if(s<0){if(q.k.length>3&&k.includes(q.k))s=8;else return 0}
 if(k===q.k)s+=1000;else if(q.k.length>2&&k.startsWith(q.k))s+=60;else if(q.w.length>1&&n.includes(' '+q.f))s+=40;
 if(q.w.length>1&&b.includes(' '+q.f+' '))s+=5;
 return s}
const rank=(L,f)=>L.map(f).filter(x=>x&&x.n>0);
/* partial search: at least two of the words, one of them in the name, or all but one when there are only two */
const best=(a,b)=>b.n-a.n;
const plus=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return new Intl.DateTimeFormat('sv-SE').format(x)};
function dates(t){const n=pacific(),wd=new Date(n+'T12:00').getDay(),f=' '+flat(t)+' ',m=/ (tonight|today|tomorrow|this weekend|weekend|this week) /.exec(f);if(!m)return null;const sat=wd===0?-1:6-wd,
 r=/ton|tod/.test(m[1])?[n,n]:/tom/.test(m[1])?[plus(n,1),plus(n,1)]:/weekend/.test(m[1])?[wd===6||wd===0||wd===5?n:plus(n,sat-1),plus(n,sat+1)]:[n,plus(n,7)];return{from:r[0],to:r[1],rest:f.replace(m[0],' ').trim()}}
function search(t){
 const when=dates(t);if(when)return dated(when,t);
 const G=look(t,false);if(words(t).length<2||G.reduce((n,g)=>n+g.L.length,0)>2)return G;
 /* few full matches: add the ones that have most of the words */
 const got=new Set(G.flatMap(g=>g.L.map(x=>x.t+x.m))),P=look(t,true).map(g=>({t:g.t,L:g.L.filter(x=>!got.has(x.t+x.m)).slice(0,12)})).filter(g=>g.L.length);
 P.forEach(g=>{const o=G.find(x=>x.t===g.t);if(o)o.L=o.L.concat(g.L);else G.push(g)});return G}
function dated(w,t){const q=w.rest&&words(w.rest).filter(x=>!/^(shows?|events?|music|live|concerts?|things?|do|what|whats|going)$/.test(x));const f=q&&q.length?{f:q.join(' '),k:q.join(''),w:q}:null;
 const L=D.cal.filter(e=>e.date>=w.from&&e.date<=w.to&&(!/\b(music|concerts?|live)\b/i.test(t)||/^(live|jazz|rock|metal|indie|punk|rockabilly|country|hip-hop)$/.test(e.genre))).map(e=>event(e,f)).filter(x=>x.n>0),G=[];
 if(L.length)G.push({t:'Shows and Events',L,top:50});return G.concat(f?look(w.rest,false).filter(g=>g.t!=='Shows and Events'):[])}
const event=(e,q)=>({t:e.artists,m:[day(e.date),e.time,e.venue,e.hood].filter(Boolean).join(' · '),u:web(e.url)?e.url:'',go:web(e.url)?'':'cal',n:q?score(q,e.artists,[e.venue,e.hood,e.genre,e.address,e.blurb].join(' ')):1});
function look(t,part){
 const q={f:flat(t),k:key(t),w:words(t),part};if(!q.w.length)return[];
 const B=window.BANDS27,G=[],add=(t,L)=>{if(L.length)G.push({t,L,top:L.reduce((m,x)=>Math.max(m,x.n),0)})};
 add('Site Pages',rank(PAGES,p=>({t:p[0],m:'Page on this site',go:p[1],u:p[2],n:score(q,p[0],p[3]||'')})).sort(best));
 if(B){
  add('Bands and Artists',rank(B.list(),b=>({t:b.name,m:[b.genre||(b.style==='Style not listed'?'':b.style),b.area,b.shows[0]?'Next show '+day(b.shows[0].date)+', '+b.shows[0].venue:''].filter(Boolean).join(' · '),u:b.url,band:b,n:score(q,b.name,[b.style,b.genre,b.also,b.area==='Seattle'?'':b.area,b.about,b.shows.map(s=>s.venue).join(' ')].join(' '))})).sort(best));
  add('Seattle Music Links',B._t.rest.flatMap(r=>rank(r.L,x=>({t:x.name,m:x.t,u:x.url,n:score(q,x.name,x.t+' '+r.t)}))).sort(best));
 }
 let S=[];try{S=(window.ALL_STORIES||STORIES).slice()}catch(_){}
 const have=new Set(S.map(s=>s&&s.slug));
 add('Stories',rank(S.concat(D.arch.filter(s=>s&&s.slug&&!have.has(s.slug))),s=>s&&s.slug&&s.title?{t:s.title,m:s.rollout_undated?'Story':'Story · '+day(s.date,1),story:s.slug,live:have.has(s.slug),x:s.dek,d:s.date||'',n:score(q,s.title,[s.dek,s.beat,s.topic].concat(s.body||[]).join(' '))}:null).sort((a,b)=>String(b.d).localeCompare(String(a.d))));
 add('Shows and Events',rank(D.cal,e=>event(e,q)));
 add('Major Events and Tickets',rank(D.big,e=>({t:e.event_name,m:[day(e.event_start,1),e.venue,e.actual_city_state].filter(Boolean).join(' · '),u:web(e.official_event_url)?e.official_event_url:'/major-events/',n:score(q,e.event_name,[e.event_type,e.venue,e.actual_city_state].join(' '))})));
 add('Businesses',rank(D.biz,x=>({t:x.n,m:[x.c,x.a].filter(Boolean).join(' · '),biz:x.n,x:x.b,n:score(q,x.n,[x.c,x.a,x.b].join(' '))})).sort(best));
 add('Places to Visit',rank(D.places,v=>({t:v.name,m:[v.sec,v.address].filter(Boolean).join(' · '),x:v.blurb,u:web(v.url)?v.url:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v.name+', '+(v.address||'Seattle, WA')),n:score(q,v.name,[v.sec,v.address,v.blurb].join(' '))})).sort(best));
 add('Crime News and Police Statements',rank(D.crime.map(c=>({h:c.headline,o:c.outlet,hood:c.hood,d:c.date,u:c.url,b:[c.blurb,c.kind].join(' ')})).concat(D.police.map(c=>({h:c.headline,o:c.who,hood:c.hood,d:c.date,u:c.url||c.source_url||(c.source&&c.source.url)||'',b:c.summary}))),c=>({t:c.h,m:[day(c.d,1),c.hood,c.o].filter(Boolean).join(' · '),u:web(c.u)?c.u:'/?go=crime',d:c.d,n:score(q,c.h,[c.hood,c.o,c.b].join(' '))})).sort((a,b)=>String(b.d).localeCompare(String(a.d))));
 return G.sort((a,b)=>(b.top>999)-(a.top>999)||(b.top>=40)-(a.top>=40)||0);
}
function guess(t){const B=window.BANDS27;if(!B)return[];const N=new Map();const put=n=>{n=String(n||'').trim();if(n&&n.length<44&&!N.has(key(n)))N.set(key(n),n)};
 B.list().forEach(b=>put(b.name));B._t.rest.forEach(r=>r.L.forEach(x=>put(x.name)));D.biz.forEach(x=>put(x.n));D.places.forEach(x=>put(x.name));D.cal.forEach(e=>{put(e.venue);put(e.artists)});return B.near(t,[...N.values()],3)}
const link=x=>x.story?'href="?story='+encodeURIComponent(x.story)+'" data-sr-story="'+E(x.story)+'"':x.biz?'href="/" data-sr-biz="'+E(x.biz)+'"':x.go?'href="/?go='+E(x.go)+'" data-sr-go="'+E(x.go)+'"':'href="'+E(x.u)+'"'+(/^\//.test(x.u)?'':' target="_blank" rel="noopener"');
/* one click handler for the menu box, the results page and the Bands page */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-sr-story],[data-sr-go],[data-sr-biz],[data-sr-all],[data-sr-try]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
 const d=a.dataset;let live=false;try{live=(window.ALL_STORIES||STORIES).some(s=>s.slug===d.srStory)}catch(_){}
 if(d.srStory&&!live)return;e.preventDefault();e.stopPropagation();shut();
 if(d.srStory){STATE.story=d.srStory;go('read')}
 else if('srAll' in d)open(d.srAll);
 else if(d.srTry)open(d.srTry);
 else if(d.srBiz!=null||d.srGo==='dir')shop(d.srBiz||'');
 else go(d.srGo)},true);
function shop(n){const q=document.getElementById('dirQ'),b=document.getElementById('dirNb'),c=document.getElementById('dirCol'),s=document.getElementById('dirCat');if(!q)return;if(s)s.value='all';
 if(!c.offsetWidth||c.getBoundingClientRect().right<=0){if(b)b.click();else c.classList.add('show')}
 if(!c.offsetWidth)document.documentElement.classList.add('dir27');
 q.value=n;q.dispatchEvent(new Event('input',{bubbles:true}));if(n){const r=[...document.querySelectorAll('#dirList .drow')].find(r=>r.querySelector('.nm').textContent===n)||document.querySelector('#dirList .drow');if(r&&!r.classList.contains('open'))r.querySelector('.dn').click()}}
/* ---- the box in the menu ---- */
let box=null,pop=null;
function shut(){if(pop)pop.hidden=true}
function put(){const r=box.getBoundingClientRect(),w=pop.offsetWidth;pop.style.top=(r.bottom+6)+'px';pop.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';pop.style.maxHeight=Math.max(220,innerHeight-r.bottom-20)+'px'}
function suggest(){
 const t=box.value.trim();if(t.length<2){shut();pop.replaceChildren();return}
 const G=search(t),all=G.reduce((n,g)=>n+g.L.length,0),cap=G.length>4?3:G.length>2?4:7;
 pop.innerHTML=G.map(g=>'<h4>'+E(g.t)+'</h4>'+(g.L.some(x=>x.n>999)?g.L.slice().sort(best):g.L).slice(0,cap).map(x=>'<a '+link(x)+'>'+E(x.t)+'<span>'+E(x.m)+'</span></a>').join('')).join('')||'<div class="none">'+(done?'Nothing found for “'+E(t)+'”.':'Searching…')+'</div>'+guess(t).map(n=>'<a href="/" data-sr-try="'+E(n)+'">Did you mean '+E(n)+'?</a>').join('');
 if(all)pop.insertAdjacentHTML('beforeend','<a class="all" href="/" data-sr-all="'+E(t)+'">'+(all===1?'Open the results page':'See all '+all.toLocaleString('en-US')+' results')+' for “'+E(t)+'”</a>');
 pop.hidden=false;put()}
function menu(){
 const n=document.getElementById('nav');if(!n||document.getElementById('nbSearch'))return;
 const f=document.createElement('form');f.id='nbSearch';f.setAttribute('role','search');f.innerHTML='<input type="search" id="nbQ" placeholder="Search" aria-label="Search the whole site" autocomplete="off">';n.appendChild(f);
 pop=document.createElement('div');pop.id='srPop';pop.hidden=true;document.body.appendChild(pop);box=f.querySelector('input');
 ['focus','pointerdown','input'].forEach(t=>box.addEventListener(t,load));
 box.addEventListener('input',suggest);box.addEventListener('focus',()=>{if(box.value.trim().length>1)suggest()});
 f.addEventListener('submit',e=>{e.preventDefault();const a=!pop.hidden&&pop.querySelector('a.on');if(a){a.click();return}if(box.value.trim().length>1){const t=box.value;shut();box.blur();open(t)}});
 box.addEventListener('keydown',e=>{if(e.key==='Escape'){shut();box.blur();return}if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;const L=[...pop.querySelectorAll('a')];if(!L.length||pop.hidden)return;e.preventDefault();let i=L.findIndex(a=>a.classList.contains('on'));if(i>=0)L[i].classList.remove('on');i=e.key==='ArrowDown'?(i+1)%L.length:(i<=0?L.length-1:i-1);L[i].classList.add('on');L[i].scrollIntoView({block:'nearest'})});
 document.addEventListener('click',e=>{if(!pop.contains(e.target)&&e.target!==box)shut()});addEventListener('scroll',()=>{if(!pop.hidden)put()},{passive:true});addEventListener('resize',()=>{if(document.activeElement!==box)shut();else if(!pop.hidden)put()});
}
/* ---- the results page ---- */
const wide=new Set();
function open(t){t=String(t||'').trim();if(!t)return;STATE.q=t;wide.clear();const same=STATE.view==='search';if(same){mount(true);scrollTo({top:0,behavior:'instant'})}else go('search');address()}
function address(){try{history.replaceState(history.state,'','/#search='+encodeURIComponent(STATE.q||''))}catch(_){}}
function results(){
 const host=document.getElementById('sr27');if(!host)return;const t=(STATE.q||'').trim(),out=host.querySelector('.sr-out');
 if(t.length<2){out.innerHTML='<p class="bn-none">Type a band, a story, a venue, a business, a neighborhood or a crime.</p>';host.querySelector('.sr-count').textContent='';return}
 const G=search(t),all=G.reduce((n,g)=>n+g.L.length,0),alt=all?[]:guess(t);
 host.querySelector('.sr-count').textContent=all?all.toLocaleString('en-US')+(all===1?' result':' results')+' for “'+t+'”':done?'Nothing found for “'+t+'”':'Searching…';
 out.innerHTML=(G.length>2?'<p class="sr-jump">'+G.map((g,i)=>'<button type="button" data-j="'+i+'">'+E(g.t)+' ('+g.L.length+')</button>').join(' ')+'</p>':'')+
 (alt.length?'<p class="bn-none">Did you mean '+alt.map(n=>'<button type="button" data-sr-try="'+E(n)+'">'+E(n)+'</button>').join(' or ')+'?</p>':'')+
 G.map((g,i)=>{const L=g.L.some(x=>x.n>999)?g.L.slice().sort(best):g.L,n=wide.has(g.t)?L.length:8;
  const strong=g.t==='Bands and Artists'?L.filter(x=>x.n>=40).slice(0,3):[];
  return'<section id="sr-'+i+'"><h3>'+E(g.t)+'</h3>'+strong.map(x=>BANDS27.card(x.band)).join('')+'<ul>'+L.filter(x=>!strong.includes(x)).slice(0,n).map(x=>'<li><a '+link(x)+'>'+E(x.t)+'</a><span class="m">'+E(x.m)+'</span>'+(x.x?'<span class="x">'+E(String(x.x).slice(0,170)+(String(x.x).length>170?'…':''))+'</span>':'')+'</li>').join('')+'</ul>'+(L.length>n?'<button type="button" class="more" data-more="'+E(g.t)+'">Show all '+L.length+'</button>':'')+'</section>'}).join('')+
 (done?'<section><h3>Crime Records Since 2008</h3><ul><li><a href="/?go=crime&amp;find='+encodeURIComponent('q:'+t)+'">Search Seattle crime reports, arrests and 911 calls for “'+E(t)+'”</a><span class="m">Seattle Crime Database</span></li></ul></section>':'')}
function mount(again){
 const host=document.getElementById('searchHost');if(!host)return;
 if(!host.firstChild){host.innerHTML='<section id="sr27" class="sr27"><h2 class="room">Search</h2><form role="search"><input type="search" aria-label="Search the whole site" placeholder="Search the whole site" autocomplete="off"><button type="submit">Search</button></form><p class="sr-count" role="status"></p><div class="sr-out"></div></section>';
  const f=host.querySelector('form'),i=f.querySelector('input');let t=0;const run=()=>{STATE.q=i.value;wide.clear();results();address()};
  i.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,130)});f.addEventListener('submit',e=>{e.preventDefault();clearTimeout(t);run();if(innerWidth<=760)i.blur()});
  host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.more){wide.add(b.dataset.more);results()}else if(b.dataset.j){const s=document.getElementById('sr-'+b.dataset.j),n=document.getElementById('nav');s.scrollIntoView({block:'start',behavior:'instant'});requestAnimationFrame(()=>{const r=n.getBoundingClientRect(),y=s.getBoundingClientRect().top;if(r.bottom>0&&y<r.bottom)scrollBy({top:y-r.bottom-10,behavior:'instant'})})}
   else if(b.dataset.band27)open(b.dataset.band27)})}
 const i=host.querySelector('input');if(document.activeElement!==i)i.value=STATE.q||'';load();results();
}
function changed(){if(pop&&!pop.hidden&&document.activeElement===box&&!pop.querySelector('a.on'))suggest();results()}
function hash(){const m=/^#search=(.*)$/.exec(location.hash);if(!m)return;let t='';try{t=decodeURIComponent(m[1])}catch(_){}if(!t.trim())return;STATE.q=t;if(STATE.view==='search')mount(true);else{go('search');address()}}
addEventListener('popstate',()=>setTimeout(()=>{const m=/^#search=(.*)$/.exec(location.hash);if(m&&STATE.view==='search'){try{STATE.q=decodeURIComponent(m[1])}catch(_){}mount(true)}},0));
window.SEARCH27={open,mount,search,guess,load,_t:D};
menu();addEventListener('hashchange',hash);
if(document.readyState==='complete')hash();else addEventListener('load',()=>setTimeout(hash,0),{once:true});
mount();
})();

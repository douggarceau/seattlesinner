/* Seattle Desk inside the Music page (owner, Dec 21, 2026). One closed dropdown: bands and show history, venues, owners and bookers, photographers, with its own search.
   Read in the reader's browser from the public files at douggarceau.com/seattle-desk/data/, so it stays current with no scheduled task.
   Only the public music records are read. Leads, the story queue, contacts, ratings and play counts stay off this site. */
(()=>{'use strict';
const BASE='https://douggarceau.com/seattle-desk/data/';
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const key=s=>norm(s).replace(/^the /,'');
const by=(a,b)=>key(a.name).localeCompare(key(b.name),'en',{numeric:true});
const OUT=/\b(drag(?! the river)|queer\w*|lgbt\w*|pride|dj)\b/i, SHUT=/^(the kraken bar|high dive|the here after)/i;
const day=d=>/^\d{4}-\d\d-\d\d/.test(d||'')?new Date(d.slice(0,10)+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';
const host=u=>String(u||'').replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'').split('?')[0].slice(0,50);
const link=(u,t)=>/^https?:\/\//.test(u||'')?'<a href="'+E(u)+'" target="_blank" rel="noopener">'+E(t||host(u))+'</a>':'';
const line=(t,h)=>h?'<p><b>'+t+':</b> '+h+'</p>':'';
let data=null,open=false,q='';
function load(){
 if(data)return data;
 const get=f=>fetch(BASE+f).then(r=>{if(!r.ok)throw 0;return r.json()});
 return data=Promise.all([get('band-activity.json'),get('band-links.json'),get('venue-event-source-roster.json'),get('venue-people.json'),get('photographer-source-roster.json'),
   window.BANDS27?BANDS27.ready():0]).then(([A,L,V,P,H])=>{
  const all=(A.bands||[]).filter(b=>b.local!==false&&!b.off_beat&&!OUT.test(b.band)), bill=new Map();
  all.forEach(b=>(b.shows||[]).forEach(s=>{const k=s.date+'|'+s.room;(bill.get(k)||bill.set(k,[]).get(k)).push(b.band)}));
  const band=b=>{const S=(b.shows||[]).slice().sort((x,y)=>y.date.localeCompare(x.date)),ln=((L.bands||{})[key(b.band)]||{}).links||[],
     k=window.BANDS27?BANDS27.key(b.band):'',clip=k&&BANDS27.clip(k),
     mates=[...new Set(S.flatMap(s=>bill.get(s.date+'|'+s.room)||[]))].filter(n=>n!==b.band).sort((x,y)=>key(x).localeCompare(key(y)));
   return{name:b.band,sub:S[0]?S[0].room:'',t:norm([b.band,S.map(s=>s.room+' '+s.town).join(' ')].join(' ')),
    body:()=>line('Songs',clip?'<a href="#" data-play="'+E(k)+'" data-name="'+E(b.band)+'" data-url="'+E((ln[0]||{}).url||'')+'">▶ Play songs</a>':'')+
     line('Shows',S.map(s=>E([day(s.date),s.room,s.town].filter(Boolean).join(', '))).join('; '))+
     line('On the same bills',mates.map(E).join(', '))+
     line('Links',ln.map(l=>link(l.url,l.label)).filter(Boolean).join(', '))}};
  const here=all.filter(b=>b.local===true).map(band).sort(by), once=all.filter(b=>b.local!==true).map(band).sort(by);
  const venues=(V.records||[]).filter(v=>!SHUT.test(v.name)).map(v=>({name:v.name,at:v.locality||v.actual_municipality||'Other',sub:v.locality||'',t:norm(v.name+' '+(v.locality||'')),
    body:()=>line('Where',E(v.locality||v.actual_municipality||''))+line('Calendar',link(v.official_event_calendar||v.source))})).sort(by);
  const people=(P.people||[]).map(p=>({name:p.name,sub:p.venue,t:norm([p.name,p.role,p.venue,p.area].join(' ')),
    body:()=>line('Role',E(p.role))+line('Venue',E([p.venue,p.area].filter(Boolean).join(', ')))+line('Source',E(p.source))+line('Booking page',link(p.page))})).sort(by);
  const photos=(H.records||[]).map(r=>({name:r.public_professional_name,sub:(r.specialties||[]).join(', '),t:norm([r.public_professional_name,(r.specialties||[]).join(' '),'photographer'].join(' ')),
    body:()=>line('Work',E((r.specialties||[]).join(', ')))+line('Portfolio',(r.official_urls||[]).map(u=>link(u)).filter(Boolean).join(', '))})).sort(by);
  const letters=L=>{const G=new Map();L.forEach(i=>{let c=key(i.name).charAt(0).toUpperCase();if(!/[A-Z]/.test(c))c='0-9';(G.get(c)||G.set(c,[]).get(c)).push(i)});return[...G].map(([t,items])=>({t,items}))};
  const towns=[...new Set(venues.map(v=>v.at))].sort().map(t=>({t,items:venues.filter(v=>v.at===t)}));
  return[{t:'Bands and Show History',groups:[{t:'Seattle bands',groups:letters(here)},{t:'Played here, home town not confirmed',groups:letters(once)}],items:here.concat(once)},
   {t:'Venues by Neighborhood and Town',groups:towns,items:venues},
   {t:'Club Owners and Talent Buyers',items:people},
   {t:'Photographers',items:photos}];
 }).catch(e=>{data=null;throw e});
}
/* rows are built only when their dropdown is opened */
function rows(box,items,step){
 const ul=document.createElement('ul'),more=document.createElement('button');more.type='button';more.className='dk-more';more.textContent='Show more';let n=0;
 const add=()=>{items.slice(n,n+step).forEach(it=>{const li=document.createElement('li'),d=document.createElement('details');d.innerHTML='<summary><span class="dk-n">'+E(it.name)+'</span>'+(it.sub?' <span class="dk-s">'+E(it.sub)+'</span>':'')+'</summary>';
   d.addEventListener('toggle',()=>{if(d.open&&!d.dataset.f){d.dataset.f=1;d.insertAdjacentHTML('beforeend','<div class="dk-b">'+(it.body()||'<p>Nothing more on file.</p>')+'</div>')}});li.appendChild(d);ul.appendChild(li)});n+=step;more.hidden=n>=items.length};
 more.onclick=add;box.append(ul,more);add();
}
function group(g){
 const d=document.createElement('details');d.className='dk-g';d.innerHTML='<summary>'+E(g.t)+'</summary><div class="dk-in"></div>';
 d.addEventListener('toggle',()=>{if(!d.open||d.dataset.f)return;d.dataset.f=1;const box=d.lastChild;if(g.groups)g.groups.forEach(x=>box.appendChild(group(x)));else rows(box,g.items,60)});
 return d;
}
function paint(S){
 const out=S.querySelector('.dk-out'),text=q;out.innerHTML='<p>Loading…</p>';
 load().then(G=>{
  if(text!==q)return;out.innerHTML='';const w=norm(text).split(' ').filter(Boolean);
  if(!w.length){G.forEach(g=>out.appendChild(group(g)));return}
  let any=false;G.forEach(g=>{const rank=i=>key(i.name)===key(text)?0:key(i.name).startsWith(key(text))?1:w.every(x=>norm(i.name).includes(x))?2:3;
   const hit=g.items.filter(i=>w.every(x=>i.t.includes(x))).sort((a,b)=>rank(a)-rank(b)||by(a,b));if(!hit.length)return;any=true;
   const h=document.createElement('h3');h.textContent=g.t;out.appendChild(h);rows(out,hit,12)});
  if(!any)out.innerHTML='<p>Nothing matches “'+E(text)+'”. Try part of a name.</p>';
 }).catch(()=>{out.innerHTML='<p>The Seattle Desk did not load. Close it and open it again.</p>'});
}
function mount(){
 if(document.getElementById('desk27'))return;const ctl=document.querySelector('#page1 .p1-gigs')||document.querySelector('#music27[data-m27="music"] .ctl27');if(!ctl)return;
 const S=document.createElement('details');S.id='desk27';
 S.innerHTML='<summary>Seattle Desk: bands, venues, owners and bookers, photographers</summary><input type="search" placeholder="Search the Seattle Desk" aria-label="Search the Seattle Desk" autocomplete="off"><div class="dk-out"></div>';
 const inp=S.querySelector('input');let t=0;inp.value=q;
 inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{q=inp.value.trim();paint(S)},150)});
 S.addEventListener('toggle',e=>{if(e.target!==S)return;open=S.open;if(S.open&&!S.dataset.f){S.dataset.f=1;paint(S)}});
 ctl.before(S);if(open)S.open=true;
}
new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});mount();
})();

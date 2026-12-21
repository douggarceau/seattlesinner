/* Seattle Music Directory, its own page at /?go=directory (owner, Dec 21, 2026): the only place on the site that lists venues, bars, nightclubs, studios, shops, bookers and radio.
   It replaced the side board, the Seattle Desk and the lists under the bands, which repeated each other.
   Places: data/directory.json and the venue and studio links in the SEATTLE MUSIC LINKS block. Owners and bookers: the public file at douggarceau.com/seattle-desk/data/.
   Everything runs in the reader's browser: no scheduled task. */
(()=>{'use strict';
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const flat=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const key=s=>flat(s).replace(/^the /,'').replace(/ (tavern|saloon|seattle|studios?|recording( co)?|theatre|theater|lounge|cafe|and club)\b/g,'').replace(/ /g,'');
const web=u=>/^https?:\/\//.test(u||'')?u:'';
let data=null,q='';const open=new Set();
function links(){const out=[];document.querySelectorAll('#music-links .gl-block').forEach(b=>{const k=b.dataset.kind,t=b.querySelector('h3').textContent.trim();
 const g=k==='venues'?'Music Venues':k==='studios'?'Recording Studios':/writer|press/i.test(t)?'Music Writers and Press':/radio|dj|podcast/i.test(t)?'Radio and Podcasts':k==='people'?'Producers and Historians':'';if(!g)return;
 b.querySelectorAll('.gl-grid a').forEach(a=>out.push({g,n:a.textContent.trim(),w:a.href,m:''}))});return out}
const TITLE={'Music venues':'Music Venues','Recording studios':'Recording Studios','Record stores':'Record Stores','Instrument shops':'Instrument Shops'};
function load(){if(data)return data;const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()});
 return data=Promise.all([get('/data/directory.json'),get('https://douggarceau.com/seattle-desk/data/venue-people.json').catch(()=>({people:[]}))]).then(([d,p])=>{
  const L=(d.items||[]).map(x=>({g:TITLE[x.c]||x.c,n:x.n,w:web(x.w)||web(((x.s||[]).find(s=>web(s[1]))||[])[1]),m:x.a}));
  const seen=new Set(L.map(x=>key(x.n)));links().forEach(x=>{const k=key(x.n);if(seen.has(k)||/^(The Showbox & Showbox SoDo|Dusty Strings Music Store)$/.test(x.n))return;seen.add(k);L.push(x)});
  (p.people||[]).forEach(x=>L.push({g:'Club Owners and Bookers',n:x.name,w:web(x.page),m:[x.role,x.venue].filter(Boolean).join(', ')}));
  const G=new Map();L.sort((a,b)=>flat(a.n).replace(/^the /,'').localeCompare(flat(b.n).replace(/^the /,''),'en',{numeric:true})).forEach(x=>{x.t=flat([x.n,x.m,x.g].join(' '));(G.get(x.g)||G.set(x.g,[]).get(x.g)).push(x)});
  return[...G].sort((a,b)=>a[0].localeCompare(b[0]));
 }).catch(e=>{data=null;throw e})}
const row=x=>'<li>'+(x.w?'<a href="'+E(x.w)+'" target="_blank" rel="noopener">'+E(x.n)+'</a>':'<b>'+E(x.n)+'</b>')+(x.m?'<span>'+E(x.m)+'</span>':'')+'</li>';
function paint(S){const out=S.querySelector('.d27-out');load().then(G=>{
  const w=flat(q).split(' ').filter(Boolean);let any=false;
  out.innerHTML=G.map(([t,L])=>{const R=w.length?L.filter(x=>w.every(y=>x.t.includes(y))):L;if(!R.length)return'';any=true;return'<details data-g="'+E(t)+'"'+(w.length||open.has(t)?' open':'')+'><summary>'+E(t)+'</summary><ul>'+R.map(row).join('')+'</ul></details>'}).join('');
  if(!any)out.innerHTML='<p>Nothing matches “'+E(q)+'”. Try part of a name.</p>';
 }).catch(()=>{out.innerHTML='<p>The directory did not load. Reload the page to try again.</p>'})}
function mount(host){if(!host||host.firstChild)return;
 host.innerHTML='<section id="dir27s" aria-labelledby="d27h"><h2 id="d27h">Seattle Music Directory</h2><input type="search" placeholder="Search a venue, bar, studio, shop or booker" aria-label="Search the music directory" autocomplete="off"><div class="d27-out"><p>Loading…</p></div></section>';
 const S=host.firstChild,i=S.querySelector('input');let t=0;i.value=q;i.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{q=i.value.trim();paint(S)},120)});
 S.addEventListener('toggle',e=>{const g=e.target.dataset&&e.target.dataset.g;if(!g||q)return;if(e.target.open)open.add(g);else open.delete(g)},true);paint(S)}
function show(n){q=n||'';const i=document.querySelector('#dir27s input');if(i){i.value=q;paint(document.getElementById('dir27s'))}if(STATE.view!=='dir')go('dir')}
/* every old Business Directory button opens it here */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#dirNb,.biz27,button[data-dir]');if(!a)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();show('')},true);
window.DIR27={mount,show};
mount(document.getElementById('dirHost'));
})();

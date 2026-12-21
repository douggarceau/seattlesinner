/* Seattle Bands (owner, Dec 21, 2026: "where are the hundreds of bands list"). Opens from the Bands tab, /?go=bands and /#music-links.
   The names and links come from the SEATTLE MUSIC LINKS block of index.html, styles and home towns from data/bands.json, upcoming shows from data/cal.json.
   Everything runs in the reader's browser: no scheduled task and no daily work. */
(()=>{'use strict';
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const deb=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ');
const key=s=>deb(s).replace(/^\s*the /,'').replace(/[^a-z0-9]/g,'');
const flat=s=>deb(s).replace(/[^a-z0-9]+/g,' ').trim();
/* the keys in data/bands.json keep accented letters out, the way the file was built */
const dkey=s=>s.toLowerCase().replace(/&/g,'and').replace(/^the /,'').replace(/[^a-z0-9]/g,'');
const NONE='Style not listed';
const S={q:'',style:'',area:'',soon:false};let bands=null,rest=[],root=null,extra=false;
const pacific=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date());
const day=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const REST=[['Venues',/^venues$/],['Studios',/^studios$/],['Radio, DJs and Podcasts',/dj|radio|podcast/i],['Photographers',/photograph/i],['Music Writers and Press',/writer|press/i],['Videos and Records',/video|record|live sets/i],['More Seattle Music Links',/./]];
function read(){
 if(bands)return;bands=[];const boxes=new Map(REST.map(r=>[r[0],[]])),seen=new Set();
 document.querySelectorAll('#music-links .gl-block').forEach(b=>{
  const kind=b.dataset.kind,title=b.querySelector('h3').textContent.trim();
  b.querySelectorAll('.gl-grid a').forEach(a=>{
   const name=a.textContent.trim(),url=a.href;if(!name)return;
   if(kind==='artists'){const k=key(name);if(seen.has(k))return;seen.add(k);
    bands.push({name,url,k,dk:dkey(name),sort:flat(name).replace(/^the /,''),group:title,style:NONE,genre:'',area:/puget/i.test(title)?'Puget Sound':'Seattle',shows:[]});return}
   const box=REST.find(r=>r[1].test(kind)||r[1].test(title))[0];boxes.get(box).push({name,url,t:title});
  });
 });
 bands.sort((a,b)=>a.sort.localeCompare(b.sort,'en',{numeric:true}));
 rest=[...boxes].filter(x=>x[1].length).map(([t,L])=>({t,L:L.sort((a,b)=>flat(a.name).replace(/^the /,'').localeCompare(flat(b.name).replace(/^the /,'')))}));
}
function details(){
 if(extra)return extra;
 const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()});
 return extra=Promise.allSettled([
  get('/data/bands.json').then(d=>{const M=d.bands||{};bands.forEach(b=>{const x=M[b.dk];if(!x)return;b.style=x.style||NONE;b.genre=x.genre||'';b.also=(x.also||[]).join(' ');if(x.area)b.area=x.area;
   b.note=x.status==='disbanded'?'Broken up':x.status==='reunion-only'?'Reunion shows only':x.type==='cover_band'?'Cover band':x.type==='tribute_act'?'Tribute act':''})}),
  get('/data/cal.json').then(d=>{const t=pacific(),by=new Map(bands.filter(b=>b.k.length>3).map(b=>[b.k,b]));
   (d.events||[]).filter(e=>e.date>=t&&/^(live|jazz|rock|metal|indie|punk|rockabilly|country|hip-hop|blues|folk|pop|soul)$/.test(e.genre||'')).sort((a,b)=>a.date.localeCompare(b.date)).forEach(e=>{
    const p=[e.artists,...e.artists.split(/\s*(?:,|;|\/|\+|&|:|\(|\)|\||—|–|\s-\s|\bw\/|\bwith\b|\bfeat\.?|\band\b)\s*/i)];
    new Set(p.map(key)).forEach(k=>{const b=by.get(k);if(b&&!b.shows.some(s=>s.date===e.date&&s.venue===e.venue))b.shows.push(e)})})})
 ]).then(()=>paint(true));
}
const hit=(h,w)=>w.every(x=>h.includes(x));
const words=()=>flat(S.q).split(' ').filter(w=>w&&!/^(the|and|bands?)$/.test(w));
function match(b,w){
 if(S.style){const [s,g]=S.style.split('~');if(b.style!==s||(g&&b.genre!==g))return false}
 if(S.area&&b.area!==S.area)return false;
 if(S.soon&&!b.shows.length)return false;
 if(!w.length)return true;
 const h=' '+flat([b.name,b.style,b.genre,b.also,b.area,b.note,b.group,b.shows.map(s=>s.venue).join(' ')].join(' '));
 return hit(h,w)||(key(S.q).length>2&&b.k.includes(key(S.q)));
}
const show=(b,full)=>{const s=b.shows[0];if(!s)return'';return'<span class="bn-show">'+(full?'':'Next show: ')+(/^https:\/\//.test(s.url||'')?'<a href="'+E(s.url)+'" target="_blank" rel="noopener">'+E(day(s.date)+', '+s.venue)+'</a>':E(day(s.date)+', '+s.venue))+'</span>'};
const row=b=>'<li><a class="bn-n" href="'+E(b.url)+'" target="_blank" rel="noopener">'+E(b.name)+'</a><span class="bn-m">'+E([b.genre||(b.style!==NONE?b.style:''),b.area,b.note].filter(Boolean).join(' · '))+'</span>'+show(b)+'</li>';
const letter=b=>/^[a-z]/.test(b.sort)?b.sort[0].toUpperCase():'0-9';
const num=n=>n.toLocaleString('en-US');
function selects(){
 const st=root.querySelector('[data-f=style]'),ar=root.querySelector('[data-f=area]'),C={},A={};
 bands.forEach(b=>{const c=C[b.style]||(C[b.style]={n:0,g:{}});c.n++;if(b.genre)c.g[b.genre]=(c.g[b.genre]||0)+1;A[b.area]=(A[b.area]||0)+1});
 const L=Object.keys(C).filter(s=>s!==NONE).sort();
 st.innerHTML='<option value="">All styles</option>'+L.map(s=>'<optgroup label="'+E(s)+'"><option value="'+E(s)+'">'+E('All '+s)+' ('+C[s].n+')</option>'+Object.keys(C[s].g).sort().map(g=>'<option value="'+E(s+'~'+g)+'">'+E(g)+' ('+C[s].g[g]+')</option>').join('')+'</optgroup>').join('')+(C[NONE]?'<option value="'+NONE+'">'+NONE+' ('+C[NONE].n+')</option>':'');
 ar.innerHTML='<option value="">All towns</option>'+Object.keys(A).sort((a,b)=>A[b]-A[a]||a.localeCompare(b)).map(a=>'<option value="'+E(a)+'">'+E(a==='Puget Sound'?'Elsewhere on Puget Sound':a)+' ('+A[a]+')</option>').join('');
 st.value=S.style;ar.value=S.area;
 root.querySelector('.bn-cats').innerHTML='<b>Styles in this list:</b> '+L.map(s=>'<button type="button" data-style="'+E(s)+'">'+E(s)+' ('+C[s].n+')</button>').join(' ')+(C[NONE]?' <b>Still missing:</b> <button type="button" data-style="'+NONE+'">'+C[NONE].n+' bands with no style listed</button>':'');
}
function paint(full){
 if(!root||!root.isConnected)return;if(full)selects();
 const w=words(),L=bands.filter(b=>match(b,w)),out=root.querySelector('.bn-list'),az=root.querySelector('.bn-az'),any=S.q.trim()||S.style||S.area||S.soon;
 root.querySelector('.bn-count').textContent=any?num(L.length)+(L.length===1?' band':' bands')+' found':num(L.length)+' bands and artists, A to Z';
 root.querySelector('[data-a=clear]').hidden=!any;
 root.querySelector('[data-a=soon]').setAttribute('aria-pressed',String(S.soon));
 root.querySelectorAll('.bn-cats button').forEach(b=>b.setAttribute('aria-pressed',String(S.style.split('~')[0]===b.dataset.style)));
 if(S.soon){az.hidden=true;let d='';const G=[];L.flatMap(b=>b.shows.map(s=>({b,s}))).sort((a,b)=>a.s.date.localeCompare(b.s.date)||a.b.sort.localeCompare(b.b.sort)).forEach(x=>{if(x.s.date!==d){d=x.s.date;G.push([d,[]])}G[G.length-1][1].push(x)});
  out.innerHTML=G.map(([d,R])=>'<section class="bn-g"><h3>'+E(day(d))+'</h3><ul>'+R.map(({b,s})=>'<li><a class="bn-n" href="'+E(b.url)+'" target="_blank" rel="noopener">'+E(b.name)+'</a><span class="bn-m">'+E([s.time,b.genre].filter(Boolean).join(' · '))+'</span><span class="bn-show"><a href="'+E(/^https:\/\//.test(s.url||'')?s.url:b.url)+'" target="_blank" rel="noopener">'+E(s.venue)+'</a></span></li>').join('')+'</ul></section>').join('')}
 else{const G={};L.forEach(b=>(G[letter(b)]||(G[letter(b)]=[])).push(b));const K=Object.keys(G);az.hidden=L.length<40;
  az.innerHTML=K.map(k=>'<button type="button" data-l="'+k+'">'+k+'</button>').join('');
  out.innerHTML=K.map(k=>'<section class="bn-g" id="bn-'+k+'"><h3>'+k+'</h3><ul>'+G[k].map(row).join('')+'</ul></section>').join('')}
 if(!L.length)out.innerHTML='<p class="bn-none">'+(S.soon&&!any?'No shows listed right now.':'No bands match. Try a shorter name or press Clear.')+'</p>';
 const M=root.querySelector('.bn-rest');let more=0;
 M.innerHTML=rest.map(r=>{const R=w.length?r.L.filter(x=>hit(' '+flat(x.name+' '+x.t+' '+r.t),w)||(key(S.q).length>2&&key(x.name).includes(key(S.q)))):r.L;if(!R.length)return'';more+=R.length;
  return'<details'+(w.length?' open':'')+'><summary>'+E(r.t)+' ('+R.length+')</summary><ul>'+R.map(x=>'<li><a class="bn-n" href="'+E(x.url)+'" target="_blank" rel="noopener">'+E(x.name)+'</a>'+(x.t!==r.t&&!/^seattle venues$/i.test(x.t)?'<span class="bn-m">'+E(x.t)+'</span>':'')+'</li>').join('')+'</ul></details>'}).join('');
 root.querySelector('.bn-resth').hidden=!M.innerHTML;
 if(!L.length&&w.length&&more)out.innerHTML='<p class="bn-none">No bands match, but '+more+(more===1?' other Seattle music link does':' other Seattle music links do')+'. See below.</p>';
}
function mount(){
 const host=document.getElementById('bandsHost');if(!host||host.firstChild)return;read();
 host.innerHTML='<section id="bands27" aria-labelledby="bnH"><h2 class="room" id="bnH">Seattle Bands</h2>'+
  '<p class="bn-in">Bands and artists from Seattle and around Puget Sound. Click a name to open the band’s own page. Search also finds venues, studios, radio, photographers and writers.</p>'+
  '<div class="bn-bar"><input type="search" data-f="q" placeholder="Search a band, style, town or venue" aria-label="Search Seattle bands" autocomplete="off"><select data-f="style" aria-label="Style"></select><select data-f="area" aria-label="Town"></select><button type="button" data-a="soon" aria-pressed="false">Playing Soon</button></div>'+
  '<p class="bn-cats"></p><div class="bn-top"><output class="bn-count" aria-live="polite"></output><button type="button" data-a="clear" hidden>Clear</button></div>'+
  '<div class="bn-az" role="group" aria-label="Jump to a letter"></div><div class="bn-list"></div><h3 class="bn-resth">More Seattle Music</h3><div class="bn-rest"></div></section>';
 root=host.firstChild;const q=root.querySelector('[data-f=q]');q.value=S.q;let t=0;
 q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{S.q=q.value;paint()},90)});
 root.addEventListener('change',e=>{const f=e.target.dataset.f;if(f==='style'||f==='area'){S[f]=e.target.value;paint()}});
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.a==='soon'){S.soon=!S.soon;paint()}
  else if(b.dataset.a==='clear'){S.q=S.style=S.area='';S.soon=false;q.value='';paint(true)}
  else if(b.dataset.style){S.style=S.style===b.dataset.style?'':b.dataset.style;root.querySelector('[data-f=style]').value=S.style;paint()}
  else if(b.dataset.l){const g=document.getElementById('bn-'+b.dataset.l);if(g){g.scrollIntoView({block:'start',behavior:'instant'});requestAnimationFrame(()=>{const n=document.getElementById('nav').getBoundingClientRect(),y=g.getBoundingClientRect().top;if(n.bottom>0&&n.top<90)scrollBy({top:y-n.bottom-10,behavior:'instant'})})}}});
 paint(true);details();
}
/* the old address of the list */
function hash(){if(location.hash!=='#music-links')return;try{history.replaceState(history.state,'','/?go=bands')}catch(_){}go('bands')}
/* names and links for the site search box */
function find(t){read();const w=flat(t).split(' ').filter(Boolean),k=key(t);if(!w.length)return[];
 return bands.map(b=>({name:b.name,url:b.url,t:b.group==='Jazz players'?'Jazz artist':'Band or artist',s:b.k===k?3:b.k.startsWith(k)?2:hit(' '+flat(b.name),w)?1:0})).concat(rest.flatMap(r=>r.L.map(x=>({name:x.name,url:x.url,t:r.t==='More Seattle Music Links'?'Seattle music':r.t,s:key(x.name)===k?3:hit(' '+flat(x.name),w)?1:0})))).filter(x=>x.s).sort((a,b)=>b.s-a.s).slice(0,6)}
window.BANDS27={mount,find,_t:{S,get bands(){read();return bands},get rest(){return rest}}};
/* any link to the old address opens the page itself, before the front-page router sees the click */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href$="#music-links"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.closest('#music-links'))return;e.preventDefault();e.stopPropagation();go('bands')},true);
addEventListener('hashchange',hash);
if(document.readyState==='complete')hash();else addEventListener('load',()=>setTimeout(hash,0),{once:true});
mount();
})();

/* The 10-song player (owner, Dec 21, 2026: "i want a player that will hold 10 songs ... randomize seattle music ...". The style picker came out the same day: the band style labels were wrong.).
   Holds up to 10 of the 30-second clips from Apple's public music search, for bands in data/listen.json. The list stays in the reader's own browser.
   Bands are drawn at random, one song each, so no band is favored. No scheduled task. */
(()=>{'use strict';
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MAX=10,STORE='songs27';
const good=s=>s&&typeof s.title==='string'&&/^https:\/\/[^/]+\.apple\.com\//.test(s.src||'');
let L=[];try{L=(JSON.parse(localStorage.getItem(STORE))||[]).filter(good).slice(0,MAX)}catch(_){}
let at=0,box,au,busy=false,note='';
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(L))}catch(_){}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const has=s=>L.some(x=>x.src===s.src);
function paint(){
 if(!box)return;
 box.querySelector('.p27-tab').textContent=(au.paused?'▶':'❚❚')+' Seattle Ten Song Player';
 box.querySelector('[data-a=play]').textContent=au.paused?'Play':'Pause';
 const ol=box.querySelector('ol');
 ol.innerHTML=L.map((s,i)=>'<li><button type="button" class="p27-s" data-i="'+i+'" aria-current="'+(i===at&&!!au.src)+'">'+E(s.title)+' <span>'+E(s.band)+'</span></button><button type="button" class="p27-x" data-x="'+i+'" aria-label="Remove '+E(s.title)+'">×</button></li>').join('');
 box.querySelector('.p27-n').textContent=note||(L.length?L.length+' of '+MAX+' songs. 30-second clips from Apple Music.':'Empty. Press Random Mix, or type a band name to add songs.');
 box.querySelectorAll('[data-a=random]').forEach(b=>b.disabled=busy);
 document.querySelectorAll('.bn-add').forEach(b=>{const on=L.some(x=>x.src===b.dataset.src);b.textContent=on?'Added':L.length>=MAX?'Player full':'Add';b.disabled=on||L.length>=MAX});
}
function go(i){if(!L.length){au.removeAttribute('src');paint();return}at=(i+L.length)%L.length;au.src=L[at].src;const p=au.play();if(p)p.catch(()=>{});paint()}
function add(s){if(!good(s)||has(s)||L.length>=MAX)return false;L.push(s);save();paint();return true}
/* one random song from each of n bands drawn at random */
async function draw(n){
 await window.BANDS27.ready();
 const have=new Set(L.map(x=>x.k)),pool=shuffle(BANDS27.list().filter(b=>BANDS27.clip(b.k)&&!have.has(b.k)));
 const out=[];
 for(let i=0;i<pool.length&&out.length<n&&i<60;i+=14){
  const some=pool.slice(i,i+14),r=await fetch('https://itunes.apple.com/lookup?country=US&entity=song&limit=8&id='+some.map(b=>BANDS27.clip(b.k)).join(','));if(!r.ok)throw 0;
  const res=(await r.json()).results||[];
  some.forEach(b=>{if(out.length>=n)return;const id=BANDS27.clip(b.k),T=res.filter(x=>x.wrapperType==='track'&&x.artistId===id&&x.previewUrl);if(!T.length)return;const t=T[Math.random()*T.length|0],s={k:b.k,band:b.name,title:t.trackName,src:t.previewUrl};if(good(s))out.push(s)});
 }
 return out;
}
function fill(replace){
 if(busy)return;busy=true;note='Finding songs…';paint();
 const fresh=replace||L.length>=MAX,old=L;if(fresh){L=[];au.pause();au.removeAttribute('src')}
 draw(MAX-L.length).then(S=>{S.forEach(s=>{if(!has(s)&&L.length<MAX)L.push(s)});if(!L.length)L=old;note=S.length?'':'No songs found.';save();busy=false;if(fresh&&S.length)go(0);else{paint();if(au.paused&&S.length)go(L.length-S.length)}})
  .catch(()=>{L=old;note='The songs did not load. Try again in a minute.';busy=false;paint()});
}
/* add songs from inside the player: type a band name, then press Add beside a song */
const flat=x=>String(x).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'');
let seq=0,wait;const got={};
const out=()=>box.querySelector('.p27-found');
function songs(b){
 const mine=++seq,o=out(),id=BANDS27.clip(b.k);
 const show=T=>{if(mine!==seq)return;o.innerHTML='<p>Songs by '+E(b.name)+'</p><ul>'+T.map(t=>'<li><span>'+E(t.title)+'</span><button type="button" class="bn-add" data-src="'+E(t.src)+'">Add</button></li>').join('')+'</ul>';o.songs=T;paint()};
 if(got[b.k])return show(got[b.k]);
 o.innerHTML='<p>Loading songs…</p>';
 fetch('https://itunes.apple.com/lookup?country=US&entity=song&limit=40&id='+id).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{
  const seen=new Set(),T=(j.results||[]).filter(x=>x.wrapperType==='track'&&x.artistId===id&&!seen.has(flat(x.trackName))&&seen.add(flat(x.trackName))).map(x=>({k:b.k,band:b.name,title:x.trackName,src:x.previewUrl})).filter(good).slice(0,8);
  if(!T.length)throw 0;got[b.k]=T;show(T)}).catch(()=>{if(mine===seq)o.innerHTML='<p>The songs for '+E(b.name)+' did not load. Try again in a minute.</p>'});
}
async function find(){
 const q=flat(box.querySelector('.p27-q').value),mine=++seq,o=out();
 if(!q){o.innerHTML='';return}
 try{await window.BANDS27.ready()}catch(_){o.innerHTML='<p>The band list did not load. Try again in a minute.</p>';return}
 if(mine!==seq)return;
 const all=BANDS27.list().filter(b=>flat(b.name).includes(q)),has_=all.filter(b=>BANDS27.clip(b.k));
 const one=has_.find(b=>flat(b.name)===q||flat(b.name)==='the'+q)||(has_.length===1&&has_[0]);
 if(one)return songs(one);
 o.hits=has_.slice(0,12);
 o.innerHTML=has_.length?'<p>'+(has_.length>12?'Keep typing, or press a band.':'Press a band to see its songs.')+'</p><div class="p27-bands">'+o.hits.map((b,i)=>'<button type="button" data-b="'+i+'">'+E(b.name)+'</button>').join('')+'</div>':
  '<p>'+(all.length?'No song clips yet for '+E(all[0].name)+'.':'No band by that name on the list.')+'</p>';
}
function open(on){box.querySelector('.p27-body').hidden=!on;box.querySelector('.p27-tab').setAttribute('aria-expanded',String(on));if(on)paint()}
function mount(){
 box=document.createElement('section');box.id='player27';box.setAttribute('aria-label','Seattle Ten Song Player');
 box.innerHTML='<div class="p27-body" hidden><h2 class="p27-h">Seattle Ten Song Player</h2><div class="p27-row"><button type="button" data-a="random">Random Mix</button></div>'+
  '<label class="p27-l" for="p27q">Add songs: type a band name</label><input type="search" id="p27q" class="p27-q" placeholder="Band name" autocomplete="off"><div class="p27-found" aria-live="polite"></div>'+
  '<div class="p27-row"><button type="button" data-a="prev">Back</button><button type="button" data-a="play">Play</button><button type="button" data-a="next">Next</button><button type="button" data-a="clear">Clear</button></div><ol></ol><p class="p27-n" aria-live="polite"></p></div><button type="button" class="p27-tab" aria-expanded="false"></button>';
 au=document.createElement('audio');au.id='p27audio';au.preload='none';document.body.append(au,box);
 au.addEventListener('ended',()=>{if(at+1<L.length)go(at+1)});
 ['play','pause'].forEach(ev=>au.addEventListener(ev,paint));
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();note='';const d=b.dataset;
  if(b.classList.contains('p27-tab'))open(box.querySelector('.p27-body').hidden);
  else if(d.a==='random')fill(true);
  else if(d.b!==undefined)songs(out().hits[+d.b]);
  else if(b.classList.contains('bn-add'))add(out().songs.find(x=>x.src===d.src));
  else if(d.a==='play'){if(!au.paused)au.pause();else if(au.src)au.play().catch(()=>{});else if(L.length)go(at);else fill(true)}else if(d.a==='prev')go(at-1);else if(d.a==='next')go(at+1);
  else if(d.a==='clear'){L=[];at=0;au.pause();au.removeAttribute('src');au.load();save();paint()}
  else if(d.i!==undefined)go(+d.i);
  else if(d.x!==undefined){const i=+d.x,cur=i===at;L.splice(i,1);if(i<at)at--;save();if(cur&&au.src){const was=!au.paused;au.pause();au.removeAttribute('src');au.load();if(was&&L.length)go(Math.min(at,L.length-1))}paint()}});
 const q=box.querySelector('.p27-q');
 q.addEventListener('input',()=>{clearTimeout(wait);wait=setTimeout(find,250)});
 q.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();clearTimeout(wait);find()}});
 /* one thing plays at a time */
 document.addEventListener('play',e=>{document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true);
 paint();
}
/* page one holds the player open at the top; everywhere else it is the small corner tab */
function place(host){
 if(host){if(box.parentNode!==host){host.appendChild(box);box.classList.add('p27-top');open(true)}}
 else if(box.parentNode!==document.body){document.body.appendChild(box);box.classList.remove('p27-top');open(false)}
}
window.PLAYER27={place,add(s){const ok=add(s);if(ok&&box.querySelector('.p27-body').hidden)paint();return ok},sync:paint,get list(){return L.slice()}};
mount();
})();

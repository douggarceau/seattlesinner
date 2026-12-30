/* Photos in the Calendar, Music, Explore and search lists (owner, Dec 30, 2026: "i need pics too").
   Real licensed photos only, always of that exact artist, venue or place, from data/list-photos.json and the stories themselves.
   A listing with no such photo gets a plain panel with the venue's name: never a stand-in, never a generated picture.
   Crime Watch keeps its own pictures (crimephotos.js). */
(()=>{'use strict';
const norm=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const E=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* a tribute night is not the artist */
const NOT=/\b(tribute|covers?|music of|songs of|screening|film|book)\b/i;
let D=null,V=new Map();
const venue=n=>{const k=norm(n)+' ';return D.places.find(p=>p.v.some(v=>k.startsWith(v+' ')))};
const artist=t=>{if(NOT.test(t))return null;const k=' '+norm(t)+' ';return D.artists.find(a=>k.includes(' '+a.n+' '))};
const place=n=>{const k=norm(n);return D.places.find(p=>p.x.includes(k))};
const story=slug=>{let s;try{s=(window.ALL_STORIES||STORIES).find(x=>x.slug===slug)}catch(_){}const p=s&&s.photo;return p&&p.src&&!p.graphic&&p.credit&&p.license?{src:p.src,thumb:small(p.src),alt:p.alt,credit:p.credit.split(' · ')[0],license:p.license,page:p.page}:null};
const small=s=>s.replace(/(upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/\w\/\w\w\/[^/]+\/)\d+px-/,'$1330px-').replace(/(upload\.wikimedia\.org\/wikipedia\/commons)\/(\w\/\w\w)\/([^/]+\.(?:jpe?g|png))$/i,'$1/thumb/$2/$3/330px-$3');
const lic=x=>/^(CC|Public)/i.test(x)?x.replace(/^Public domain.*/i,'Public domain'):'used with permission for press';
const pic=(p,big,text)=>'<img src="'+E(big?p.src:p.thumb||p.src)+'" alt="'+E(p.alt)+'" loading="lazy" decoding="async"><small class="mpc">'+(text||!p.page?'Photo: '+E(p.credit)+' · '+E(lic(p.license)):'Photo: <a href="'+E(p.page)+'" target="_blank" rel="noopener">'+E(p.credit)+'</a> · '+E(lic(p.license)))+'</small>';
const panel=t=>'<i class="mpp" aria-hidden="true">'+E(t)+'</i>';
const short=t=>String(t||'').split(/ — | - |\(|,/)[0].replace(/^the /i,'').trim();
function box(p,big,t,text){const s=document.createElement('span');s.className='mp'+(big?' big':'')+(p?'':' none');s.dataset.t=t||'';s.innerHTML=p?pic(p,big,text):panel(t);return s}
function shows(){
 for(const u of document.querySelectorAll('#music27 .ul27')){
  /* one photo is large each day: the first one that has a photo */
  let lead=!!u.querySelector('.mp.big');
  for(const li of u.querySelectorAll('.sh27:not([data-mp])')){li.dataset.mp='1';
   const t=(li.querySelector('.ar b')||{}).textContent||'',v=((li.querySelector('.ar small')||{}).textContent||'').split(' · ')[0],p=artist(t)||venue(v),big=!!p&&!lead;
   if(big){lead=true;li.classList.add('mpbig')}li.prepend(box(p,big,short(v)||'Seattle'))}}
 const k=document.querySelector('#music27 .pk27:not([data-mp])');
 if(k){k.dataset.mp='1';const t=(k.querySelector('.t')||{}).textContent||'',v=((k.querySelector('.v')||{}).textContent||'').split(' · ')[1]||'',p=artist(t)||venue(v);if(p){k.classList.add('mpbig');k.prepend(box(p,true,short(v),true))}}
 for(const a of document.querySelectorAll('#music27 .cov27 .row27:not([data-mp])')){a.dataset.mp='1';a.prepend(box(story(a.dataset.story),false,'Music',true))}}
function explore(){const g=document.querySelector('.vgrid:not([data-mp])');if(!g||!g.querySelector('.vcard'))return;g.dataset.mp='1';
 const on=document.querySelector('.pads .pad.on span'),sec=on?on.textContent:'Seattle';let lead=false;const C=[...g.querySelectorAll('.vcard')];
 for(const c of C){const p=place(c.querySelector('h4').textContent),big=!!p&&!lead;c.prepend(box(p,!!p,sec));if(big){lead=true;c.classList.add('mpbig');g.prepend(c)}}}
/* search results, story cards and the show rows on every other page */
function found(){
 for(const a of document.querySelectorAll('#findHits27 a[data-find-kind]:not([data-mp])')){
   a.dataset.mp='1';
   const h=a.querySelector('b')?.textContent||'',meta=a.querySelector('span')?.textContent||'';
   let photo;
   if(a.dataset.findKind==='0')photo=story(new URL(a.href).searchParams.get('story'));
   else if(a.dataset.findKind==='1')photo=artist(h)||meta.split(' · ').map(venue).find(Boolean);
   else if(a.dataset.findKind==='2')photo=place(h)||venue(h);
   if(photo)a.prepend(box(photo,false,h,true))
 }
 let lead=!!document.querySelector('#view .sc.mpbig');
 for(const c of document.querySelectorAll('#view .sc[data-story]:not([data-mp])')){c.dataset.mp='1';const p=story(c.dataset.story),big=!!p&&!lead;
  c.prepend(box(p,!!p,/^crime-/.test(c.dataset.story)?'Crime Watch':'Story',true));if(big){lead=true;c.classList.add('mpbig')}}
 for(const r of document.querySelectorAll('#view .sh:not([data-mp])')){r.dataset.mp='1';const t=(r.querySelector('.who b')||{}).textContent||'',v=((r.querySelector('.who span')||{}).textContent||'').split(' · ')[0],p=artist(t)||venue(v);
  r.classList.add('mpr');r.insertBefore(box(p,false,short(v)||'Seattle',true),r.firstChild)}
 for(const c of document.querySelectorAll('#view .ev:not([data-mp])')){c.dataset.mp='1';const t=(c.querySelector('h4')||{}).textContent||'',v=((c.querySelector('.where')||{}).textContent||'').split(' · ')[0],p=artist(t)||venue(v);c.prepend(box(p,!!p,short(v)||'Seattle',true))}}
window.MAGPH={artist:t=>D&&artist(t),venue:t=>D&&venue(t)};
let q=0;function run(){q=0;if(!D)return;try{shows()}catch(_){}try{explore()}catch(_){}try{found()}catch(_){}}
const later=()=>{if(!q)q=requestAnimationFrame(run)};
/* a photo that will not load is tried twice more (the photo library limits many pictures at once), then becomes the plain panel */
document.addEventListener('error',e=>{const i=e.target;if(!i||i.tagName!=='IMG')return;const m=i.closest('.mp'),n=+i.dataset.n||0;if(!m&&!/wikimedia\.org/.test(i.src))return;
 if(n<2){i.dataset.n=n+1;const u=i.src;setTimeout(()=>{if(i.isConnected){i.removeAttribute('src');i.src=u}},2500*(n+1)+Math.random()*1500);return}
 if(m){m.classList.add('none');m.innerHTML=panel(m.dataset.t)}},true);
fetch('/data/list-photos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{if(!d)return;D=d;const go=()=>{new MutationObserver(later).observe(document.body,{childList:true,subtree:true});run()};document.body?go():addEventListener('DOMContentLoaded',go)}).catch(()=>{});
})();

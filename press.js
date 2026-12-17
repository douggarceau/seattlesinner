/* Shared news layout. This page supplies its own publication links and update feeds. */
(() => {
 'use strict';
 const edition=document.currentScript.dataset.edition;
 const settings=window.EDITION27?.press || {};
 const homes=settings.tiles || [];
 const root=document.documentElement, $=s=>document.querySelector(s), by=id=>document.getElementById(id);
 const element=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el};
 root.dataset.edition=edition;

 function tile({id,title,url,label,image,eager},compact=false){
  const a=element('a','news-promo');
  a.dataset.pub=id;a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  a.setAttribute('aria-label',title+(label?' — '+label:'')+' (opens in a new tab)');
  const frame=element('span','np-art');
  const art=new Image();
  art.alt=title;art.decoding='async';art.referrerPolicy='no-referrer';
  if(compact||!eager)art.loading='lazy';
  art.src=image;
  frame.appendChild(art);a.appendChild(frame);return a;
 }
 function group(rows,kind){
  const g=element('div','np-set '+kind);
  g.setAttribute('role','group');
  g.setAttribute('aria-label',settings.localRail?'Local information':'Other publications');
  if(settings.localRail)g.dataset.localRail='1';
  rows.forEach(p=>g.append(tile(p,kind==='np-more')));return g;
 }
 function bookTile(){
  const info=settings.book;
  const a=element('a','np-book');a.href=info.url;
  const cover=new Image();cover.src=info.image;cover.alt='';cover.loading='lazy';
  if(info.placement==='right'){
   a.target='_blank';a.rel='noopener noreferrer';cover.onerror=()=>cover.remove();
  }
  a.append(cover,element('span','',info.title));
  return a;
 }
 const holidayBase=new URL('./',document.currentScript.src);
 const holidayEnd=Date.parse(document.currentScript.dataset.end||'2027-01-02T00:00:00-05:00');
 function decorate(group,side){
  const remaining=holidayEnd-Date.now();
  if(!(remaining>0))return;
  const img=element('img','np-christmas');
  img.alt='';img.setAttribute('aria-hidden','true');
  img.decoding='async';img.draggable=false;
  img.style.cssText='display:block;width:100%!important;height:clamp(120px,15vw,192px)!important;max-width:210px!important;object-fit:contain!important;margin:0 auto!important;pointer-events:none;flex:none';
  img.onerror=()=>img.remove();
  img.src=new URL(side?'holiday-rudolph.webp':'holiday-santa.webp',holidayBase).href;
  const first=group.querySelector('.np-revenue')||group.firstElementChild;
  if(!first||group.classList.contains('np-phone'))group.append(img);
  else first.after(img);
  setTimeout(()=>img.remove(),remaining);
 }
 function phone(){
  const g=group(homes.slice(0,2),'np-phone');
  decorate(g,0);decorate(g,1);
  if(homes.length>2&&settings.mobileMore){
   const more=element('details','np-details');
   more.append(element('summary','','Other publications'),group(homes.slice(2),'np-more'));g.append(more);
  }
  return g;
 }
 function stack(side){
  return group(homes.slice(0,settings.railCount??2).filter((_,i)=>i%2===side),'np-rail');
 }
 function cleanTime(s,zone){
  if(!s||typeof s!=='string'||!/^\d{4}-\d\d-\d\d/.test(s))return null;
  const full=s.length>10&&/(Z|[+-]\d\d:?\d\d)$/i.test(s);
  const d=new Date(full?s:s.slice(0,10)+'T12:00:00Z');
  if(!Number.isFinite(+d)||full&&+d>Date.now()+300000)return null;
  const day=x=>x.toLocaleDateString('sv-SE',{timeZone:zone});
  if(day(d)>day(new Date()))return null;
  const cfg={month:'short',day:'numeric',timeZone:zone};
  if(day(d).slice(0,4)!==day(new Date()).slice(0,4))cfg.year='numeric';
  return {date:day(d),sort:full?+d:0,text:'Updated '+d.toLocaleDateString('en-US',cfg)+(full?', '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:zone}):''),raw:full?s:s.slice(0,10)};
 }
 function stamp(host,dates,zone='America/New_York'){
  if(!host)return;
  const v=dates.map(d=>cleanTime(d,zone)).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date)||b.sort-a.sort)[0];
  if(!v)return;
  let s=host.querySelector('.nd-stamp');if(!s){s=element('time','nd-stamp');host.append(s)}
  if(s.dateTime!==v.raw){s.dateTime=v.raw;s.textContent=v.text;s.title='Latest published update · '+zone.replaceAll('_',' ')}
 }
 function cityStamp(){
  const zone=window.T27?.tz||'America/New_York';
  let dates=[];try{dates=[...new Set(STORIES.filter(s=>s.title&&s.slug).map(s=>s.date))]}catch{}
  const update=()=>{
   stamp($('.clsbar.top'),dates,zone);
   const p=$('.sup27'),d=$('.clsbar.top .nd-stamp');
   if(p&&d){const mobile=p.querySelector('time')||element('time','nd-phone-stamp');mobile.textContent=d.textContent;mobile.dateTime=d.dateTime;if(!mobile.isConnected)p.append(mobile)}
  };
  update();
  const files=settings.updates||['headlines','cal'];
  files.forEach(file=>fetch('data/'+file+'.json',{cache:'no-cache'}).then(res=>res.ok?res.json():null).then(d=>{
    if(d&&Array.isArray(d.items||d.events)&&(d.items||d.events).length){dates.push(d.asof);update()}
  }).catch(()=>{}));
 }
 function publicationMenu(){
  if(!homes.length)return;
  const n=by('nav');if(!n||!n.querySelector('.more27')||by('pubs27'))return;
  const list=group(homes,'np-more');list.id='pubs27';list.hidden=true;
  if(settings.book?.placement==='menu')list.append(bookTile());
  const b=element('button','nb27 pubs27b','Our Other Publications');b.type='button';b.dataset.k='pubs';b.setAttribute('aria-controls','pubs27');
  function show(yes){list.hidden=!yes;b.setAttribute('aria-expanded',String(yes))}
  b.onclick=()=>show(list.hidden);show(false);n.append(b);n.after(list);
  document.addEventListener('click',e=>{if(!list.hidden&&!e.target.closest('#pubs27,.pubs27b'))show(false)});
  document.addEventListener('keydown',e=>{if(!list.hidden&&e.key==='Escape'){show(false);b.focus()}});
 }
 function installCity(){
  const mobile=phone(),panels=[stack(0),stack(1)];
  panels.forEach(decorate);
  const book=settings.book?.placement==='right'?bookTile():null;
  let scheduled=0;
  function arrange(){
   scheduled=0;publicationMenu();
   const m=by('main27'),h=by('hero27'),box=by('rails27');
   if(!m)return;
   const front=!!h&&h.parentNode===m;
   if(front&&(mobile.childElementCount||settings.localRail)){
    if(mobile.previousElementSibling!==h)h.after(mobile);
   }else if(mobile.isConnected)mobile.remove();
   if(!box)return;
   const sides=[box.querySelector('.c.l'),box.querySelector('.c.r')];
   if(sides.some(x=>!x))return;
   box.setAttribute('aria-label',homes.length?'Other publications and local information':'Local information');
   if(!box.offsetWidth){m.style.removeProperty('--rail-min');return}
   let required=0;
   for(const [i,c] of sides.entries()){
    const group=panels[i];
    const decoration=group.querySelector('.np-christmas');
    if(decoration)decoration.style.display=front?'block':'none';
    if(c.firstElementChild!==group)c.prepend(group);
    if(i===1&&book&&book.previousElementSibling!==group)group.after(book);
    const cards=[...c.querySelectorAll(':scope > a.t27ev')];
    const end=m.getBoundingClientRect().bottom;
    const first=group.getBoundingClientRect();
    const other=[...c.children].filter(x=>x!==group&&!x.classList.contains('t27ev')&&x.offsetHeight);
    const used=first.bottom+other.reduce((n,x)=>n+x.offsetHeight+12,0);
    const num=Math.max(0,Math.floor((end-used-34)/162));
    c.classList.toggle('np-events',num>0&&cards.length>0);
    cards.forEach((x,k)=>x.classList.toggle('np-extra',k>=num));
    required=Math.max(required,Math.ceil(used-m.getBoundingClientRect().top)+8);
   }
   if(required>0&&m.style.getPropertyValue('--rail-min')!==required+'px')m.style.setProperty('--rail-min',required+'px');
  }
  function queue(){if(!scheduled)scheduled=requestAnimationFrame(arrange)}
  cityStamp();arrange();
  const wrap=$('.wrap');if(!wrap)return;
  new MutationObserver(queue).observe(wrap,{childList:true,subtree:true});
  const ro=new ResizeObserver(queue);ro.observe(wrap);if(by('main27'))ro.observe(by('main27'));
  window.addEventListener('resize',queue);window.addEventListener('pageshow',queue);
 }
 function uniform(){
  function normalize(){
   for(const sec of document.querySelectorAll('.nd-news:not([data-news-ready])')){
    const head=sec.querySelector('h2');if(!head)continue;
    const more=element('a','','All stories →'),row=element('div','nd-hdr');
    more.href='#entries';
    head.before(row);row.append(head,more);
    const ul=sec.querySelector('ul.rows');
    if(ul){
     const grid=element('div','nd-headlines');
     grid.append(...ul.querySelectorAll('li .t a'));ul.replaceWith(grid);sec.querySelector('p')?.remove();
    }
    for(const a of sec.querySelectorAll('.nd-headlines>a')){
     a.title=a.textContent;a.replaceChildren(element('span','',a.title));
    }
    sec.dataset.newsReady='1';
   }
   document.querySelectorAll('#coverSlot .sea-g [data-story]:not([title]),#hero27:not([title]),.nd-hero:not([title])').forEach(a=>{
    a.title=(a.querySelector('.ht,b')||a).textContent;
   });
  }
  const desk=by('main27');
  if(desk){new MutationObserver(normalize).observe(desk,{childList:true,subtree:true});normalize()}
  const strip=$('.clsbar.top');
  if(!strip)return;
  const box=element('div','nd-cap');
  strip.classList.add('nd-top');strip.after(box);
  const mark=$('.mast');if(!mark)return;
  const sup=$('.sup27');
  sup?.classList.add('nd-sup');mark.classList.add('nd-mark');
  const nav=by('nav');
  if(!nav||!sup)return;
  box.append(sup,mark,nav);nav.classList.add('nd-nav');
  if(by('pubs27'))nav.after(by('pubs27'));
  by('dirQ')?.addEventListener('input',()=>{const open=$('#dirList .drow.open .dn');if(open)open.click()});
  const measure=()=>{
   const page=document.documentElement, w=Math.min(1760,page.clientWidth-32);
   if(innerWidth<900)return;
   const rail=Math.round(Math.max(150,Math.min(250,w*.17)));
   const standard=w-2*(rail+30);
   const center=Math.min(standard,Math.max(838,w-560));
   page.style.setProperty('--edition-center',center+'px');
   page.style.setProperty('--edition-side',Math.min(250,(w-center)/2-16)+'px');
  };
  measure();window.addEventListener('resize',measure);
 }
 function start(){installCity();uniform()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
;(function(){/* Fit side box text. */
function fit(){var L=document.querySelectorAll('a.np-revenue,a.news-promo .np-type,a.np-book>span');for(var i=0;i<L.length;i++){var e=L[i];if(!e.offsetWidth||!e.offsetHeight)continue;var cs=getComputedStyle(e),box=e.getBoundingClientRect(),W=box.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-2,H=box.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-2;if(e.tagName==='SPAN'&&e.parentNode.classList.contains('np-book')){var pb=e.parentNode.getBoundingClientRect();H=pb.height-16}var r=document.createRange();r.selectNodeContents(e);e.style.setProperty('white-space','normal','important');e.style.setProperty('overflow-wrap','normal','important');e.style.setProperty('word-break','normal','important');var lo=8,hi=90;while(hi-lo>1){var m=(lo+hi)>>1;e.style.setProperty('font-size',m+'px','important');e.style.setProperty('line-height','1.08','important');var rb=r.getBoundingClientRect();if(rb.width>W+.5||rb.height>H+.5||e.scrollWidth>e.clientWidth+1)hi=m;else lo=m}e.style.setProperty('font-size',lo+'px','important')}}
var t;function q(){clearTimeout(t);t=setTimeout(fit,80)}addEventListener('resize',q);addEventListener('load',q);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(q);[300,1200,3000,6000].forEach(function(d){setTimeout(q,d)});
})();

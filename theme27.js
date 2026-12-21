/* 2027 theme, shared by the city sites. Site settings come from window.T27 = {a:accent, k:'kicker', n:'NAME', tz:'America/New_York'} */
window.WO_CATS=[['Live Music',/^(live|rock|rockabilly|indie|jazz|pop|electronic|folk|r&b|latin|metal|hip-hop|punk|experimental|world|goth|country|blues|soul|reggae|funk)$/i],['Comedy',/^comedy$/i],['Shows',/^(theater|dance|classical|opera|stage)$/i],['Film',/^film$/i],['Art',/^(arts|art)$/i],['Nightlife',/^(clubs|club|nightlife)$/i],['Food & Drink',/^(food|drink|dining)$/i],['Outdoors',/^recreation$/i],['Talks & Books',/^talks$/i]];
window.WO_OTHER='More Events';window.WO_SKIP=/^(sports|support|worship|drag)$/i;
(function(){
const ED=window.EDITION27||{};
const C=window.T27||{};const SEC0=(s=>window.MUSIC27?({tech:'news',music:'',explore:''}[s]??s):s)((location.search.match(/[?&]section=(news|tech|music|calendar|explore)/)||[])[1]||'');const STORY0=/[?&]story=/.test(location.search);const R=document.documentElement;
const CL=!!C.classic;if(CL&&C.pal)Object.entries(C.pal).forEach(([k,v])=>document.documentElement.style.setProperty('--c-'+k,v));/* classic: keep the site's own design; add only the six tabs, the new pages and the behavior fixes */
R.setAttribute(CL?'data-t27c':'data-t27','');if(C.skin)R.setAttribute('data-skin27',C.skin);if(C.kTop)R.setAttribute('data-ktop27','');if(C.keepArt)R.setAttribute('data-keepart','');R.style.setProperty('--a',C.a||'#E10600');
const f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&display=swap';document.head.appendChild(f);
/* calendar filter hook used by vCal: music only, or the weekend */
const MUS=/^(live|rock|rockabilly|indie|jazz|pop|electronic|folk|r&b|latin|metal|hip-hop|punk|experimental|world|goth|country|music|blues|soul|reggae|funk|classical|clubs)$/i;
let MODE=null,WK=null,SF=null;window.T27S=s=>SF?SF(s):true;
window.T27F=e=>{if(/^(support|recovery|worship)$/i.test(e.genre||'')||/\b(support group|recovery|anonymous|al-anon|12[- ]step|grief|bereavement|self[- ]help)\b/i.test(e.artists||''))return false;if(MODE==='music')return MUS.test(e.genre||'');if(MODE==='wk'&&WK)return e.date>=WK[0]&&e.date<=WK[1];return true};
const TZ=C.tz||'America/New_York';const ymd=d=>d.toLocaleDateString('en-CA',{timeZone:TZ});
const shiftDay=(day,offset)=>new Date(Date.parse(day+'T12:00:00Z')+offset*864e5).toISOString().slice(0,10);
function weekend(){const n=new Date(),td=ymd(n),dow=new Date(td+'T12:00:00').getDay();const a=k=>shiftDay(td,k);
 const fri=dow===0?a(-2):dow===6?a(-1):a(5-dow);const sun=dow===0?td:dow===6?a(1):a(7-dow);return [fri<td?td:fri,sun]}
const TECHF=s=>/^tech-/.test(s.slug)||/\b(AI|robot|tech)\b/i.test(s.title||'');
/* tabs that share a page type (Music/Calendar, News/Tech) get their own history step, labeled with the tab */
const TABV={Now:'front',News:'stories',Tech:'stories',Music:'cal',Calendar:'cal',Explore:'visit'};
const ITEMS=[
 ['Now',()=>nav('front')],
 ['News',()=>nav('stories')],
 ['Music',()=>nav('cal','music',30)],
 ['Tech',()=>{SF=TECHF;nav('stories')}],
 ['Calendar',()=>nav('cal',null,14)],
 ['Explore',()=>nav('visit')]];
function nav(v,mode,days){MODE=mode||null;try{STATE.genre='all';STATE.cq='';if(days)STATE.cdays=days;else STATE.cdays=14}catch(_){}
 try{go(v)}catch(e){const b=document.querySelector('#nav [data-go="'+v+'"]');if(b)b.click()}}
/* site tabs (optional window.T27.items = [[label, view, mode, days], ...]) */
if(C.items){ITEMS.splice(0,ITEMS.length,...C.items.map(([t,v,m,d])=>[t,()=>nav(v,m,d)]));C.items.forEach(([t,v])=>{TABV[t]=v})}
let cur='Now';
function mark(explicit=false){const mb=document.querySelector('#nav .more27');if(mb)mb.classList.toggle('on27',/^(Music|Tech|Explore)$/.test(cur));document.querySelectorAll('#nav .nb27').forEach(b=>{if(b.textContent===cur)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const sec=cur==='News'?'news':cur==='Tech'?'tech':cur==='Music'?'music':cur==='Calendar'?'calendar':cur==='Explore'?'explore':'';
 const routes={'Crime Watch':'crime',Politics:'politics',Bands:'bands','Music Directory':'directory','Town Hall':'gov'};
 const params=new URLSearchParams(location.search);
 const pending=!explicit&&cur==='Now'&&!mark.done&&
   (SEC0||/^(crime|politics|gov|bands|directory)$/.test(params.get('go')||'')||params.has('cw')||params.has('pol'));
 const detail=(cur==='Crime Watch'&&params.has('cw'))||(cur==='Politics'&&params.has('pol'));
 try{if(!pending&&!detail&&!params.has('story')){
   const qs=routes[cur]?'?go='+routes[cur]:sec?'?section='+sec:'';
   if(location.search!==qs)history.replaceState(history.state,'',location.pathname+qs);
 }}catch(_){}
 if(cur!=='Now')mark.done=1;document.title=(cur&&cur!=='Now'?cur+' | ':'')+(C.title||document.title.split(' | ').pop())}
function build(){const ae=document.activeElement,ss=ae&&ae.selectionStart,se=ae&&ae.selectionEnd;try{build0()}finally{if(ae&&ae!==document.body&&document.contains(ae)&&document.activeElement!==ae){try{ae.focus({preventScroll:true});if(ss!=null)ae.setSelectionRange(ss,se)}catch(_){}}}}
function build0(){
 const m=document.querySelector('header.mast');
 if(!CL&&m&&!m.querySelector('.wm27')){const w=document.createElement('a');w.className='wm27';w.href='/';w.setAttribute('aria-label',(C.k||'')+' '+(C.n||''));
  w.innerHTML='<span class="k"><i></i>'+(C.k||'')+'</span><span class="n"'+(C.sz?' style="font-size:'+C.sz+'"':'')+'>'+(C.n||'')+'</span><span class="r"></span>';
  w.onclick=e=>{e.preventDefault();cur='Now';mark(true);nav('front')};(m.querySelector('div')||m).appendChild(w)}
 const n=document.getElementById('nav');
 if(n&&!n.querySelector('.nb27')){ITEMS.forEach(([t,fn],i)=>{const b=document.createElement('button');b.type='button';b.className=CL?'nb27 nb':'nb27';b.textContent=t;b.style.order=i;
  b.dataset.k=t.toLowerCase();b.onclick=()=>{let v0='';try{v0=STATE.view}catch(_){}if(t!==cur&&TABV[t]===v0&&history.state&&history.state.ep){try{history.replaceState(Object.assign({},history.state,{t27tab:cur,y:scrollY}),'');history.pushState(Object.assign({},history.state,{t27tab:t,y:0}),'',location.href)}catch(_){}}cur=t;mark(true);if(t!=='Tech')SF=null;n.classList.remove('open27');fn();if(t==='News'||t==='Tech')setTimeout(()=>{const h=document.querySelector('#news27 h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}},60)};n.appendChild(b)});
  const mb=document.createElement('button');mb.type='button';mb.className=CL?'nb27 more27 nb':'nb27 more27';mb.textContent='More';mb.style.order=50;mb.setAttribute('aria-expanded','false');mb.onclick=()=>{const o=n.classList.toggle('open27');mb.setAttribute('aria-expanded',String(o))};n.appendChild(mb);mark()}
 if(!document.querySelector('.skip27')){const s=document.createElement('a');s.className='skip27';s.href='#main27';s.textContent='Skip to content';document.body.insertBefore(s,document.body.firstChild)}
 const ft=document.querySelector('footer.site-footer');
 if(ft&&!ft.querySelector('.ft27')){const d=document.createElement('div');d.className='ft27';
  d.innerHTML=(C.foot||[]).map(f=>'<button type="button" '+(f[1][0]==='#'?'data-c="'+f[1].slice(1)+'"':'data-g="'+f[1]+'"')+'>'+f[0]+'</button>').join('')+'<button type="button" data-dir="1">'+(window.MUSIC27?'Music Directory':'Business Directory')+'</button><button type="button" data-g="privacy">Privacy &amp; Contact</button><a class="all27" href="/s/">All Stories</a><span class="cp">© '+new Date().getFullYear()+' '+(ED.publisher||C.title||C.n||'')+'</span>';
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.dir){R.classList.toggle('dir27');return}if(b.dataset.c){const x=document.getElementById(b.dataset.c);if(x)x.click();return}cur='';mark();try{go(b.dataset.g)}catch(_){}});ft.insertBefore(d,ft.firstChild)}
 if(CL){ban27();hero();dedupe();cal1();labels();rails27();sec27();const nt=document.getElementById('navToggle');if(nt){nt.style.setProperty('display','none','important');const n2=document.getElementById('nav');if(n2){n2.style.setProperty('display','flex','important');n2.style.setProperty('flex-wrap','wrap','important');n2.removeAttribute('hidden');n2.classList.remove('closed','collapsed')}}return}
 ban27();hero();dedupe();cal1();labels();rails27();dress();fonts();sec27()}
/* Banner art (opt-in: window.T27.banner, optional T27.bannerM for phones): a full-width band of the site's own art
   behind the masthead and menu, fading into the page. Decorative only; it never moves or covers anything. */
function ban27(){if(!C.banner)return;let d=document.getElementById('ban27');
 if(!d){d=document.createElement('div');d.id='ban27';d.dataset.f27='';d.setAttribute('aria-hidden','true');R.style.setProperty('--ban27','url('+C.banner+')');R.style.setProperty('--ban27m','url('+(C.bannerM||C.banner)+')');R.setAttribute('data-ban27','');document.body.insertBefore(d,document.body.firstChild)}
 const n=document.getElementById('nav');if(n){const h=Math.round(n.getBoundingClientRect().bottom+scrollY+28)+'px';if(d.style.height!==h)d.style.height=h}}
addEventListener('resize',()=>{clearTimeout(ban27.t);ban27.t=setTimeout(ban27,120)});
/* Section accents (opt-in: window.T27.sec = {now,news,music,tech,calendar,explore}). The accent follows the
   page actually shown, so it stays right after Back, Forward and refresh. The masthead keeps the site's own color. */
addEventListener('popstate',ev=>{const t=ev.state&&ev.state.t27tab;if(!t||t===cur||!TABV[t])return;cur=t;SF=t==='Tech'?TECHF:null;MODE=t==='Music'?'music':null;mark()});
let lastSec='';R.style.setProperty('--brand',C.a||'#E10600');if(C.sec)R.style.setProperty('--a-ink',C.secInk||'#0B0D12');
function sec27(){let v='';try{v=STATE.view}catch(_){return}
 const want=v==='front'?'Now':v==='stories'?(cur==='Tech'?'Tech':'News'):v==='cal'?(/^(Music|Calendar)$/.test(cur)?cur:'Calendar'):v==='visit'?'Explore':v==='crime'?'Crime Watch':v==='politics'?'Politics':v==='bands'?'Bands':v==='dir'?'Music Directory':v==='search'?'Search':v==='gov'?'Town Hall':null;
 if(want&&want!==cur){cur=want;mark()}
 if(v!=='read'&&want){try{const h=history.state;if(h&&h.ep&&h.view===v&&h.t27tab!==cur)history.replaceState(Object.assign({},h,{t27tab:cur}),'')}catch(_){}}
 if(!C.sec)return;const k=v==='read'?lastSec:(want?want.toLowerCase():'');if(v!=='read')lastSec=k;
 if(R.getAttribute('data-sec27')!==k){R.setAttribute('data-sec27',k);const c=(k&&C.sec[k])||C.a||'#E10600';R.style.setProperty('--a',c);
  /* filled buttons: a deeper shade with white text where the site gives one (red, blue, purple, green); otherwise the bright color with dark text */
  R.style.setProperty('--a-fill',(k&&C.secFill&&C.secFill[k])||c);R.style.setProperty('--a-ink',(k&&C.secFill&&C.secFill[k])?'#FFFFFF':(C.secInk||'#0B0D12'))}}
/* any old serif or display face left over from earlier styling switches to the new faces */
const OLD=/Georgia|Playfair|PT Serif|Libre Caslon|Bodoni|Abril|DM Serif|Old Standard|Cinzel|Marcellus|Satisfy|Special Elite|Cormorant|Alfa Slab|Oswald|Anton|Bebas|Times|serif$/i;
function fonts(){if(C.skin)return;/* a skin sets its own type and colors; keep art and fonts as they are */document.addEventListener('keydown',e=>{if(e.key==='Escape')R.classList.remove('dir27')});
const RED=/^rgba?\((193, 18, 31|225, 6, 0|200, 16, 46)(, 1)?\)$/,swap=!/^#(E10600|C1121F)$/i.test(C.a||'');
document.body.querySelectorAll(':is(b,strong,span,a,h1,h2,h3,h4,p,button,div,small,i,em,li,summary,label,section,article,aside):not([data-f27])').forEach(e=>{e.dataset.f27='';const cs=getComputedStyle(e);
 if(swap){for(const [k,c] of [['border-left-color',cs.borderLeftColor],['border-top-color',cs.borderTopColor],['border-bottom-color',cs.borderBottomColor],['background-color',cs.backgroundColor],['color',cs.color]])if(RED.test(c))e.style.setProperty(k,'var(--a)','important')}
 const bi=cs.backgroundImage;if(bi&&/url\(/.test(bi)&&!/data:/.test(bi)&&e.getBoundingClientRect().width>120)e.style.setProperty('background-image','none','important');if(OLD.test(cs.fontFamily)){e.style.setProperty('font-family',parseFloat(cs.fontSize)>=17?'"Geist",system-ui,sans-serif':'"Geist",system-ui,sans-serif','important');e.style.setProperty('font-style','normal','important')}})}

/* lead story at the top of the front page, and one place per story */
function leadStory(){let L=[];try{L=STORIES}catch(_){return null}const td=ymd(new Date());
 const ok=s=>s&&s.title&&(!s.date||s.date<=td)&&!/^today-(and-tonight|on-the-island)-/.test(s.slug)&&(!s.until||s.until>=td)&&s.topic!=='crime'&&!(window.FPX&&FPX(s));
 const nd=L.filter(ok).reduce((m,s)=>String(s.date||'')>m?String(s.date||''):m,'');
 if(ED.statewide){ return L.find(s=>s.lead&&ok(s)&&String(s.date||'')>=nd)||L.filter(ok).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))[0]||null}
 return L.find(s=>s.lead&&ok(s)&&String(s.date||'')>=nd)||L.filter(ok).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||(/^tech-/.test(b.slug)?1:0)-(/^tech-/.test(a.slug)?1:0))[0]||null}
function hero(){let v='';try{v=STATE.view}catch(_){}const old=document.getElementById('hero27');
 if(v!=='front'){if(old)old.remove();return}
 const s=leadStory();if(!s)return;if(old&&old.dataset.story===s.slug)return;if(old)old.remove();
 const anchor=document.getElementById('whatsOn')||document.getElementById('coverSlot');if(!anchor)return;
 const H=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const k=/^tech-/.test(s.slug)?'Tech':s.topic==='music'?'Music':s.topic==='stage'?'On stage':'Top story';
 const b=document.createElement('a');b.href='?story='+encodeURIComponent(s.slug);b.id='hero27';b.dataset.story=s.slug;b.addEventListener('click',ev=>{if(!(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button))ev.preventDefault()});
 b.style.setProperty('--hb',C.heroImgs?'url('+C.heroImgs[hash(s.slug)%C.heroImgs.length]+')':'url(/img/bg27/'+HBG[hash(s.slug)%HBG.length]+'.jpg)');
 b.innerHTML='<span class="hk">'+H(k)+'</span><span class="ht">'+H(s.title)+'</span>'+(s.dek?'<span class="hd">'+H(s.dek)+'</span>':'')+'<span class="hg">Read the story →</span>';
 anchor.parentNode.insertBefore(b,anchor)}
function cal1(){const w=document.getElementById('whatsOn');if(!w||w.dataset.t27a)return;const d=w.querySelector('details.wo-d');if(!d)return;w.dataset.t27a='1';if(!w.querySelector('details[open]')){d.open=true;d.classList.add('t27auto');setTimeout(()=>d.addEventListener('toggle',()=>d.classList.remove('t27auto'),{once:true}),400)}}
function layout(){const si=document.querySelector('#nav #nbSearch input');if(si){if(innerWidth<=760&&!CL&&document.activeElement!==si)si.style.setProperty('width','36px','important');else si.style.removeProperty('width')}
const nt=document.getElementById('navToggle');if(nt){nt.style.setProperty('display','none','important');const n=document.getElementById('nav');if(n){n.style.setProperty('display','flex','important');n.removeAttribute('hidden');n.classList.remove('closed','collapsed')}}
let v='';try{v=STATE.view}catch(_){}
 /* 10 one main landmark around the editorial column, with headings */
 const w=document.querySelector('.wrap');const vw=document.getElementById('view');
 let m=document.getElementById('main27');
 if(w&&vw&&!m){m=document.createElement('div');m.id='main27';m.setAttribute('role','main');const first=document.getElementById('hero27')||document.getElementById('whatsOn')||document.getElementById('coverSlot')||vw;w.insertBefore(m,first)}
 if(m){['hero27','coverSlot','whatsOn','view'].forEach(id=>{const e=document.getElementById(id);if(e&&e.parentNode!==m)m.appendChild(e)});
  /* 2 news right under the lead, then activities */
  const cs=document.getElementById('coverSlot'),wo=document.getElementById('whatsOn');
  const order=[document.getElementById('hero27'),cs,wo,vw].filter(Boolean);const now=[...m.children].filter(x=>order.includes(x));if(now.some((x,i)=>x!==order[i]))order.forEach(e=>m.appendChild(e));
  if(vw&&vw.tagName==='MAIN')vw.setAttribute('role','region'),vw.setAttribute('aria-label','More')}
 const wm=document.querySelector('.wm27');if(wm&&!wm.getAttribute('role')){wm.setAttribute('role','heading');wm.setAttribute('aria-level','1')}
 [['.cvside .sea-h b'],['#whatsOn .wo-k'],['.jtwk .bh b'],['#hlBox .bh b'],['#beyond>h2']].forEach(([s])=>{const e=document.querySelector(s);if(e&&e.tagName!=='H2'&&!e.getAttribute('role')){e.setAttribute('role','heading');e.setAttribute('aria-level','2')}});
 /* 9 news tiles as native links */
 document.querySelectorAll('.cvside .sea-g button[data-story]').forEach(b=>{const a=document.createElement('a');for(const at of b.attributes)if(at.name!=='type')a.setAttribute(at.name,at.value);a.href='?story='+encodeURIComponent(b.dataset.story);a.innerHTML=b.innerHTML;a.addEventListener('click',ev=>{if(!(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button))ev.preventDefault()});b.replaceWith(a)});
 /* 3 side columns start level with the lead */
 const hr=null;const ls=null;if(false){const sp=ls.querySelector('.lspot');if(sp){const d=Math.round(hr.getBoundingClientRect().top-sp.getBoundingClientRect().top);if(Math.abs(d)>4){const cur=parseFloat(ls.dataset.dy||'0');ls.dataset.dy=String(cur+d);ls.style.setProperty('transform','translateY('+(cur+d)+'px)','important')}}}
 /* A link to the full calendar, without an event counter. */
 const list=document.querySelector('#whatsOn details.t27auto');
 if(list&&!list.querySelector('.t27more')&&list.querySelectorAll('.wo-r').length>5){
  const cat=list.querySelector('summary')?.textContent||'',x=document.createElement('div');
  x.className='t27more';const btn=document.createElement('button');btn.type='button';
  btn.textContent='Full event calendar →';btn.onclick=()=>{cur='Calendar';mark();nav('cal',null,14)};
  x.append(btn);list.append(x)
 }
 /* 7 honest label */
 const wk=document.querySelector('.jtwk .bh>span');if(wk&&wk.textContent!=='Selected events, next 7 days')wk.textContent='Selected events, next 7 days'}
const N27={shown:12};
function news27(){let v='';try{v=STATE.view}catch(_){}R.classList.toggle('sec27',v!=='front');if(!(v==='cal'&&/^(Music|Calendar)$/.test(cur)))R.classList.remove('music27');if(v!=='stories')return;const host=document.getElementById('view');if(!host||host.querySelector('#news27'))return;
 let L=[];try{L=STORIES.slice()}catch(_){return}const td=ymd(new Date());
 L=L.filter(s=>s&&s.title&&!/^today-(and-tonight|on-the-island)-/.test(s.slug)&&(!s.until||s.until>=td)&&(!window.T27S||T27S(s)));
 L.sort((a,b)=>(window.cwPri?cwPri(b)-cwPri(a):0)||String(b.date||'').localeCompare(String(a.date||'')));
 const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const day=d=>{if(!d)return '';const x=new Date(d+'T12:00:00');return x.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
 const yd=ymd(new Date(Date.now()-864e5)),wk=ymd(new Date(Date.now()-6*864e5));
 const grp=d=>d>=td?'Today':d>=yd?'Yesterday':d>=wk?'Earlier this week':'Older';
 const isTech=cur==='Tech';const title=isTech?'Tech':'Seattle Music News';
 const nd2=L.reduce((m,s)=>String(s.date||'')>m?String(s.date||''):m,'');const lead=(window.cwPri&&L.find(s=>cwPri(s)>0))||L.find(s=>s.lead&&String(s.date||'')>=nd2)||L.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))[0];const rest=L.filter(s=>s!==lead&&!s.rollout_undated).concat(L.filter(s=>s!==lead&&s.rollout_undated));
 const row=s=>'<a class="row27" href="?story='+encodeURIComponent(s.slug)+'" data-story="'+E(s.slug)+'"><h3 style="font-size:20px!important;line-height:1.25!important">'+E(s.title)+'</h3>'+(s.dek?'<p>'+E(s.dek)+'</p>':'')+(s.rollout_undated?'':'<span class="m">'+day(s.date)+(s.minutes>2?' · '+s.minutes+' min read':'')+'</span>')+'</a>';
 let html='<section id="news27" aria-labelledby="n27h"><h1 id="n27h" style="font-size:clamp(34px,4vw,48px)!important">'+title+'</h1><p class="cnt">'+(L.length?L.length+' stories, newest first':'No current '+(isTech?'tech ':'')+'stories.')+'</p>';
 if(lead)html+='<a class="lead27" href="?story='+encodeURIComponent(lead.slug)+'" data-story="'+E(lead.slug)+'">'+(lead.rollout_undated?'':'<span class="m">'+day(lead.date)+'</span>')+'<h2>'+E(lead.title)+'</h2>'+(lead.dek?'<p>'+E(lead.dek)+'</p>':'')+'<span class="go">Read the story →</span></a>';
 html+=(rest.length?'<h2 class="lh">Latest</h2>':'')+'<div class="list27">';let g='';
 rest.forEach((s,i)=>{const k=s.rollout_undated?'Category news':grp(s.date||'');if(k!==g){g=k;html+='<h3 class="grp27" data-i="'+i+'">'+k+'</h3>'}html+=row(s).replace('class="row27"','class="row27" data-i="'+i+'"')});
 html+='</div><div class="more27w"><span class="cnt2"></span><button type="button" class="lm27">Load more</button></div>';
 if(!isTech&&!ED.town)html+='<section class="ln27" aria-labelledby="ln27h"><h2 id="ln27h">From local newsrooms</h2><div class="ln27l"></div></section>';
 html+='</section>';host.innerHTML=html;
 const apply=()=>{const n=Math.min(N27.shown,rest.length);host.querySelectorAll('.list27 [data-i]').forEach(e=>{e.hidden=+e.dataset.i>=n});const w=host.querySelector('.more27w');w.querySelector('.cnt2').textContent=rest.length?'Showing '+n+' of '+rest.length:'';w.querySelector('.lm27').hidden=n>=rest.length};
 apply();host.querySelector('.lm27').onclick=()=>{N27.shown+=12;apply()};
 host.querySelectorAll('a[data-story]').forEach(a=>a.addEventListener('click',ev=>{if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button)return;ev.preventDefault();try{sessionStorage.setItem('n27',JSON.stringify({s:a.dataset.story,y:scrollY,n:N27.shown}))}catch(_){}}));
 if(isTech&&!L.length&&!ED.town){
  const panel=host.querySelector('#news27');
  fetch('data/archive.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(items=>{
   if(!panel.isConnected||!Array.isArray(items))return;
   const past=items.filter(s=>s&&s.title&&/^tech-[a-z0-9-]+$/.test(s.slug)&&s.date&&s.date<=td)
    .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12);
   if(!past.length)return;
   const archive=document.createElement('section');archive.className='ln27';
   archive.innerHTML='<h2>Tech archive</h2><div class="ln27l">'+past.map(s=>'<a href="/s/'+encodeURIComponent(s.slug)+'/"><b>'+E(s.title)+'</b><span>'+E(s.date)+'</span></a>').join('')+'</div>';
   panel.appendChild(archive);
  }).catch(()=>{});
 }
 if(!isTech&&!ED.town)fetch('data/headlines.json?'+Math.floor(Date.now()/6e5),{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{if(!d||!d.items)return;const own=new Set(L.map(s=>s.slug));
  const X=d.items.filter(x=>x&&x.h&&x.url&&!x.story&&!/^\?story=/.test(x.url)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,10);
  const box=host.querySelector('.ln27l');if(!box)return;if(!X.length){host.querySelector('.ln27').remove();return}
  box.innerHTML=X.map(x=>'<a href="'+E(x.url)+'" target="_blank" rel="noopener"><b>'+E(x.h)+'</b><span>'+E(x.outlet||'')+(x.date?' · '+day(x.date):'')+'</span></a>').join('')}).catch(()=>{});
 /* coming back from a story: same place, same focus */
 try{const s=JSON.parse(sessionStorage.getItem('n27')||'null');if(s&&s.s){sessionStorage.removeItem('n27');if(s.n>N27.shown){N27.shown=s.n;apply()}const a=host.querySelector('a[data-story="'+CSS.escape(s.s)+'"]');requestAnimationFrame(()=>{scrollTo(0,s.y);if(a)a.focus({preventScroll:true})});setTimeout(()=>{const b=document.querySelector('#news27 a[data-story="'+CSS.escape(s.s)+'"]');if(b){b.focus({preventScroll:true});if(Math.abs(scrollY-s.y)>40)scrollTo(0,s.y)}},250)}}catch(_){}}
/* ===== Music section page ===== */
const MAN=/^(midtown|east village|west village|lower east side|chelsea|harlem|east harlem|upper west side|upper east side|washington heights|gramercy|soho|tribeca|greenwich village|financial district|hell's kitchen|murray hill|flatiron|nolita|noho|inwood|morningside heights|union square|lincoln center|times square|theater district|kips bay|nomad|battery park|hudson yards|meatpacking|chinatown|little italy|manhattan|lower manhattan|hudson square|two bridges|yorkville|hamilton heights|sugar hill|alphabet city|bowery|uptown|downtown manhattan)/i;
function area27(h){h=String(h||'').trim();if(!h)return '';let a=h.split(/\s+[–—-]\s+|\s*·\s*/)[0].trim();
 if(/new york city/i.test(C.k||'')){if(/elmont|long island|nassau/i.test(h))return 'Nearby: Long Island';if(/rutherford|new jersey|newark|hoboken|jersey city|metlife/i.test(h))return 'Nearby: New Jersey';
  if(/^(brooklyn|queens|bronx|the bronx|staten island)/i.test(a))return a.replace(/^the /i,'').replace(/^bronx/i,'The Bronx');if(MAN.test(a)||MAN.test(h))return 'Manhattan'}
 return a}
/* Keep the edition-specific calendar/search controllers isolated. */
const music27=ED.local ? (()=>{
const G27=[['Rock & Metal',/^(rock|rockabilly|metal|punk|goth|hard rock|hardcore|industrial)$/i],['Indie',/^(indie|alternative)$/i],['Pop',/^pop$/i],['Hip-Hop & R&B',/^(hip-hop|rap|r&b|soul|funk)$/i],['Electronic',/^(electronic|clubs?|dj|house|techno)$/i],['Jazz & Blues',/^(jazz|blues)$/i],['Classical & Opera',/^(classical|opera|choral|chamber)$/i],['Folk & Country',/^(folk|country|americana|bluegrass|acoustic)$/i],['Latin & World',/^(latin|world|reggae|afrobeats?)$/i],['Genre unlisted',/^(live|music|experimental|concert)$/i]];
const gname=g=>{for(const [n,r] of G27)if(r.test(g||''))return n;return null};
const M27S={music:{d:'week',g:'',a:'',q:'',dt:'',n:150},calendar:{d:'week',g:'',a:'',q:'',dt:'',n:150}};let M27=M27S.music;const M27init={};
const cname=(g,t)=>{g=String(g||'').toLowerCase();if(/\b(family|kids|children)\b/i.test(t||'')&&!/^(theater|stage)$/.test(g))return 'Family';if(/^(tattoo|piercing|body-art)$/.test(g))return 'Tattoo & Body Art';if(/^(market|flea|fair|vintage)$/.test(g))return 'Markets & Fairs';if(/^(theater|stage|dance|comedy|burlesque|cabaret|circus|sideshow)$/.test(g))return 'Theater & Shows';if(/^(art|arts|film)$/.test(g))return 'Art & Film';if(g==='family')return 'Family';if(g==='festival')return 'Festivals';if(/^(talks|books)$/.test(g))return 'Talks & Books';if(/^(community|civic)$/.test(g))return 'Community';if(/^(recreation|fitness)$/.test(g))return 'Recreation';if(g==='volunteer')return 'Volunteer';if(gname(g)&&g!=='other')return 'Music';return 'More events'};
const C27=['Music','Theater & Shows','Art & Film','Tattoo & Body Art','Markets & Fairs','Festivals','Family','Talks & Books','Community','Recreation','Volunteer','More events'];const MQ0=new URLSearchParams(location.search);
function music27(){let v='';try{v=STATE.view}catch(_){}const K=cur==='Music'?'music':cur==='Calendar'?'calendar':'';if(v!=='cal'||!K){return}const MU=K==='music';M27=M27S[K];const gn=MU?e=>gname(e.genre):e=>cname(e.genre,e.artists);const GL=MU?G27.map(x=>x[0]):C27;const W1=MU?'show':'event';
 const host=document.getElementById('view');if(!host)return;R.classList.add('music27');
 if(!M27init[K]){M27init[K]=true;const u=MQ0;if(u.get('section')===K)['d','g','a','q','dt'].forEach(k=>{if(u.get(k))M27[k]=u.get(k)});if(M27.dt)M27.d=''}
 {const ex=host.querySelector('#music27');if(ex&&ex.dataset.m27===K)return}
 let U=[];try{U=up}catch(_){}const td=ymd(new Date());
 const NO=/^(support|worship|sports|drag)$/i,NOT=/\b(basketball|soccer|hockey|football|baseball|softball|volleyball|lacrosse|pickleball|wrestling|AA|Al-Anon|Alcoholics|Narcotics|recovery|support|grief|worship|worship service|bible study|prayer (group|meeting))\b|\bvs\.? /i;
 const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let ALL,ar,AR,gcount;
 function refreshEvents(){
   ALL=dedupeEvents(MU?U.filter(e=>e&&e.date>=td&&e.artists&&gname(e.genre)&&!/\b(bingo|trivia|karaoke|yoga|paint|craft|story ?time|workshop|class)\b/i.test(e.artists)&&!/^(support|worship|sports|family|community|recreation|volunteer|civic|drag)$/i.test(e.genre||'')):U.filter(e=>e&&e.date>=td&&e.artists&&!NO.test(e.genre||'')&&!NOT.test(e.artists)&&!(window.MUSIC27&&MUSIC27(e))));
   ALL.forEach(e=>{if(/^(paid|tba|tbd|varies|see site|n\/a)$/i.test(String(e.price||'').trim()))e.price=''});
   ar=e=>area27(e.hood||e.venue);if(new Set(ALL.map(ar)).size<3)ar=e=>String(e.venue||'').split(' / ')[0];const areas={};ALL.forEach(e=>{const a=ar(e);if(a)areas[a]=(areas[a]||0)+1});
   AR=Object.keys(areas).sort((x,y)=>(/^Nearby/.test(x)-/^Nearby/.test(y))||areas[y]-areas[x]);
   gcount={};ALL.forEach(e=>{const n=gn(e);gcount[n]=(gcount[n]||0)+1});
 }
 refreshEvents();
 const ARoptions=()=>AR.map(a=>'<option'+(M27.a===a?' selected':'')+'>'+E(a)+'</option>').join('');
 const GLoptions=()=>GL.map(n=>gcount[n]?'<option value="'+E(n)+'"'+(M27.g===n?' selected':'')+'>'+E(n)+' ('+gcount[n]+')</option>':'').join('');
 let L=[];try{L=STORIES.filter(s=>!MU||s.topic==='music'||/^nat-.*(tour|album|music)/.test(s.slug)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))}catch(_){}
 const tOpt=[['tonight',MU?'Tonight':'Today'],['tomorrow','Tomorrow'],['weekend','This weekend'],['week','Next 7 days'],['all','All upcoming']];
 host.innerHTML='<section id="music27" data-m27="'+K+'" aria-labelledby="m27h"><h1 id="m27h" style="font-size:clamp(34px,4vw,48px)!important">'+(MU?'Music':window.MUSIC27?'Other Events':'Calendar')+'</h1>'+
  '<div class="ctl27" role="group" aria-label="Filter '+W1+'s">'+
  '<div class="dt27" role="group" aria-label="Date">'+tOpt.map(([k,t])=>'<button type="button" data-d="'+k+'" aria-pressed="'+(M27.d===k)+'">'+t+'</button>').join('')+'</div>'+
  '<div class="sel27"><label>Where<select data-k="a"><option value="">Everywhere</option>'+ARoptions()+'</select></label>'+
  '<label>'+(MU?'Genre':'Category')+'<select data-k="g"><option value="">'+(MU?'All genres':'All categories')+'</option>'+GLoptions()+'</select></label>'+
  '<label>Pick a date<input type="date" data-k="dt" min="'+td+'" value="'+E(M27.dt)+'"></label>'+'<label class="q27">Search<input type="search" data-k="q" placeholder="'+(MU?'Search artist, venue, or show':'Search event, venue, or town')+'" value="'+E(M27.q)+'" autocomplete="off"></label></div></div>'+
  '<div class="pick27"></div><h2 class="lh">'+(MU?'Shows':'Events')+'</h2><div class="res27"></div>'+
  (MU&&L.length?'<section class="cov27" aria-labelledby="cov27h"><h2 id="cov27h" class="lh">Latest music coverage</h2>'+L.slice(0,6).map(s=>'<a class="row27" href="?story='+encodeURIComponent(s.slug)+'" data-story="'+E(s.slug)+'"><h3 style="font-size:20px!important">'+E(s.title)+'</h3>'+(s.dek?'<p>'+E(s.dek)+'</p>':'')+'</a>').join('')+'</section>':'')+
  '<p class="note27">Listings come from organizers’ public pages and are updated daily. Times and prices can change, so check with the venue before you go.</p></section>';
 const ctl=host.querySelector('.ctl27');
 const shortcuts=[];if(!MU&&window.MUSIC27)shortcuts.push(['/','Seattle Music Calendar']);
 if(!MU && document.querySelector('a[href="/major-events/"]'))shortcuts.push(['/major-events/','Major Events & Tickets']);
 if(MU && document.getElementById('music-links'))shortcuts.push(['/#music-links','Seattle bands']);
 if(shortcuts.length){
   const links=document.createElement('div');links.className='edition-links';
   for(const [href,title] of shortcuts){const a=document.createElement('a');a.href=href;a.textContent=title;links.append(a)}
   ctl.before(links);
 }
 const di=ctl.querySelector('input[type=date]');if(!CL)ctl.querySelectorAll('select,input').forEach(x=>x.style.setProperty('font-family','Geist,system-ui,sans-serif','important'));di.onchange=()=>{M27.dt=di.value;M27.n=150;if(M27.dt){M27.d='';ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed','false'))}else{M27.d='week';ctl.querySelector('[data-d=week]').setAttribute('aria-pressed','true')}draw()};
 ctl.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{M27.d=b.dataset.d;M27.auto=0;M27.dt='';di.value='';M27.n=150;ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});
 ctl.querySelectorAll('select').forEach(s=>s.onchange=()=>{M27[s.dataset.k]=s.value;M27.n=150;draw()});
 /* typing a search looks through every upcoming date, not just the next 7 days (owner, Dec 21, 2026); clearing it goes back */
 const wide=()=>{const on=!!qi.value.trim();if(on&&M27.d==='week'&&!M27.dt){M27.d='all';M27.auto=1}else if(!on&&M27.auto){if(M27.d==='all'&&!M27.dt)M27.d='week';M27.auto=0}else return;ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.d===M27.d&&!M27.dt)))};
 const qi=ctl.querySelector('input[type=search]');let qt;qi.oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>{M27.q=qi.value;wide();draw()},120)};
 // A slow calendar download must not replace the user's active search field.
 host.querySelector('#music27').addEventListener('calendarfeed',()=>{
   refreshEvents();
   const area=ctl.querySelector('select[data-k=a]'),genre=ctl.querySelector('select[data-k=g]');
   area.innerHTML='<option value="">Everywhere</option>'+ARoptions();
   genre.innerHTML='<option value="">'+(MU?'All genres':'All categories')+'</option>'+GLoptions();
   area.value=M27.a;genre.value=M27.g;
   clearTimeout(qt);M27.q=qi.value;draw();
 });
 host.querySelectorAll('.cov27 a[data-story]').forEach(a=>a.addEventListener('click',ev=>{if(!(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button)){ev.preventDefault();setTimeout(()=>{try{history.replaceState(history.state,'','?story='+encodeURIComponent(a.dataset.story))}catch(_){}},300)}}));
 const linkLabel=u=>'Event details';
 const range=()=>{const n=new Date(),t=ymd(n),a=k=>shiftDay(t,k);const dow=new Date(t+'T12:00:00').getDay();
  if(M27.dt)return [M27.dt,M27.dt];if(M27.d==='tonight')return [t,t];if(M27.d==='tomorrow')return [a(1),a(1)];if(M27.d==='weekend'){const fri=dow===0?a(-2):dow===6?a(-1):a(5-dow),sun=dow===0?t:dow===6?a(1):a(7-dow);return [fri<t?t:fri,sun]}if(M27.d==='week')return [t,a(6)];return [t,'9999']};
 const big=/garden|arena|center|centre|stadium|amphitheat|pavilion|hall|theat|ballroom|paramount|steel|terminal 5|beacon|apollo|town hall|ppac|showbox|moore|paramount|vets/i;
 const foldSearch=s=>String(s||'').normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/['‘’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function draw(){const [f,t]=range();const q=foldSearch(M27.q),terms=q.split(' ');
  const matches=e=>{const value=foldSearch([e.artists,e.venue,e.hood,e.genre,gn(e)].filter(Boolean).join(' '));return terms.every(term=>value.includes(term))};
  const R2=ALL.filter(e=>e.date>=f&&e.date<=t&&(M27.g?gn(e)===M27.g:(MU||q||gn(e)!=='Volunteer'))&&(!M27.a||ar(e)===M27.a)&&(!q||matches(e))).sort((a,b)=>a.date.localeCompare(b.date)||((eventTime(a.time)??9999)-(eventTime(b.time)??9999)));
  /* address keeps the choices */
  try{const u=new URLSearchParams();u.set('section',K);if(M27.dt)u.set('dt',M27.dt);else if(M27.d!=='week')u.set('d',M27.d);if(M27.g)u.set('g',M27.g);if(M27.a)u.set('a',M27.a);if(M27.q)u.set('q',M27.q);history.replaceState(history.state,'','?'+u.toString())}catch(_){}
  const pk=host.querySelector('.pick27');const tn=ALL.filter(e=>e.date===td);const p=null; /* no picks (owner, Dec 21, 2026) */
  pk.innerHTML=p&&!q&&!M27.g&&!M27.a?'<a class="pk27" href="'+E(p.url||'#')+'"><span class="k">Tonight’s pick</span><span class="t">'+E(p.artists)+'</span><span class="v">'+E([p.time||'Time not listed',p.venue,area27(p.hood)].filter(Boolean).join(' · '))+(p.price?' · '+E(p.price):'')+'</span><span class="go">'+linkLabel(p.url)+' →</span></a>':'';
  const box=host.querySelector('.res27');
  if(!R2.length){const act=[];if(M27.dt)act.push(['d',new Date(M27.dt+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric'})]);else if(M27.d!=='all')act.push(['d',tOpt.find(x=>x[0]===M27.d)[1]]);if(M27.g)act.push(['g',M27.g]);if(M27.a)act.push(['a',M27.a]);if(M27.q)act.push(['q','“'+M27.q+'”']);
   box.innerHTML='<div class="empty27"><p>No '+W1+'s match these filters.</p><div>'+act.map(([k,t])=>'<button type="button" data-x="'+k+'">'+E(t)+' ✕</button>').join('')+'<button type="button" data-x="all">Clear all</button></div></div>';
   box.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const k=b.dataset.x;if(k==='all'||k==='d'){M27.d='all';M27.dt='';di.value=''}if(k==='all'||k==='g')M27.g='';if(k==='all'||k==='a')M27.a='';if(k==='all'||k==='q'){M27.q='';qi.value=''}
    ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.d===M27.d)));ctl.querySelector('select[data-k=g]').value=M27.g;ctl.querySelector('select[data-k=a]').value=M27.a;draw()});return}
  const yr=new Date().getFullYear();let html='',d='';
  R2.slice(0,M27.n).forEach(e=>{if(e.date!==d){if(d)html+='</ul>';d=e.date;const x=new Date(e.date+'T12:00:00');
    html+='<h3 class="day27">'+x.toLocaleDateString('en-US',Object.assign({weekday:'long',month:'long',day:'numeric'},x.getFullYear()!==yr?{year:'numeric'}:{}))+'</h3><ul class="ul27">'}
   const cov=L.find(s=>{const nz=x=>String(x||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();const full=String(e.artists);const key=nz(full.includes(':')?full.split(':').slice(1).join(' '):full.split(/,| w\/ | with /)[0]);if(key.length<6||!(' '+nz(s.title)+' ').includes(' '+key+' '))return false;if(s.until&&s.until<e.date)return false;const vn=nz(String(e.venue||'').split(/[\/,(]/)[0]).replace(/^the /,'');if(vn.length<4)return false;const all=' '+nz(s.title+' '+(s.dek||'')+' '+(Array.isArray(s.body)?s.body.join(' '):s.body||''))+' ';return all.includes(' '+vn+' ')});
   html+='<li class="sh27"><span class="tm">'+E(e.time||(e.doors_time?'Doors '+e.doors_time:'Time not listed'))+'</span><span class="ar"><b>'+E(e.artists)+'</b><small>'+E([e.venue,area27(e.hood)].filter((x,i,a)=>x&&a.indexOf(x)===i).join(' · '))+(e.price?' · '+E(e.price):'')+(e.ticket_status==='sold_out'?' · Sold out':'')+'</small></span><span class="lk"><a href="'+E(e.url||e.source_url||'#')+'">'+linkLabel(e.url)+'</a>'+(cov?'<a href="?story='+encodeURIComponent(cov.slug)+'" data-story="'+E(cov.slug)+'">Read our coverage</a>':'')+'</span></li>'});
  if(d)html+='</ul>';if(R2.length>M27.n)html+='<p class="more27w"><button type="button" class="mo27">Show more '+W1+'s</button></p>';box.innerHTML=html;{const mo=box.querySelector('.mo27');if(mo)mo.onclick=()=>{const y=scrollY;M27.n+=150;draw();scrollTo(0,y)}}
  box.querySelectorAll('a[data-story]').forEach(a=>a.addEventListener('click',ev=>{if(!(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button)){ev.preventDefault();setTimeout(()=>{try{history.replaceState(history.state,'','?story='+encodeURIComponent(a.dataset.story))}catch(_){}},300)}}))}
 draw()}
 return music27;
})() : ED.town ? (()=>{
const G27=[['Rock & Metal',/^(rock|metal|punk|goth|hard rock|hardcore|industrial)$/i],['Indie',/^(indie|alternative)$/i],['Pop',/^pop$/i],['Hip-Hop & R&B',/^(hip-hop|rap|r&b|soul|funk)$/i],['Electronic',/^(electronic|clubs?|dj|house|techno)$/i],['Jazz & Blues',/^(jazz|blues)$/i],['Classical & Opera',/^(classical|opera|choral|chamber)$/i],['Folk & Country',/^(folk|country|americana|bluegrass|acoustic)$/i],['Latin & World',/^(latin|world|reggae|afrobeats?)$/i],['Genre unlisted',/^(live|music|experimental|concert)$/i]];
const gname=g=>{for(const [n,r] of G27)if(r.test(g||''))return n;return null};
const M27S={music:{d:'week',g:'',a:'',q:'',dt:'',n:150},calendar:{d:'week',g:'',a:'',q:'',dt:'',n:150}};let M27=M27S.music;const M27init={};
const cname=(g,t)=>{g=String(g||'').toLowerCase();if(/\b(family|kids|children)\b/i.test(t||'')&&!/^(theater|stage)$/.test(g))return 'Family';if(/^(theater|stage|dance|comedy)$/.test(g))return 'Theater & Shows';if(/^(art|arts|film)$/.test(g))return 'Art & Film';if(g==='family')return 'Family';if(g==='festival')return 'Festivals';if(/^(talks|books)$/.test(g))return 'Talks & Books';if(/^(community|civic)$/.test(g))return 'Community';if(/^(recreation|fitness)$/.test(g))return 'Recreation';if(g==='volunteer')return 'Volunteer';if(gname(g)&&g!=='other')return 'Music';return 'More events'};
const C27=['Music','Theater & Shows','Art & Film','Festivals','Family','Talks & Books','Community','Recreation','Volunteer','More events'];const MQ0=new URLSearchParams(location.search);
function music27(){let v='';try{v=STATE.view}catch(_){}const K=cur==='Music'?'music':cur==='Calendar'?'calendar':'';if(v!=='cal'||!K){return}const MU=K==='music';M27=M27S[K];const gn=MU?e=>gname(e.genre):e=>cname(e.genre,e.artists);const GL=MU?G27.map(x=>x[0]):C27;const W1=MU?'show':'event';
 const host=document.getElementById('view');if(!host)return;R.classList.add('music27');
 if(!M27init[K]){M27init[K]=true;const u=MQ0;if(u.get('section')===K)['d','g','a','q','dt'].forEach(k=>{if(u.get(k))M27[k]=u.get(k)});if(M27.dt)M27.d=''}
 {const ex=host.querySelector('#music27');if(ex&&ex.dataset.m27===K)return}
 let U=[];try{U=up}catch(_){}const td=ymd(new Date());
 const NO=/^(support|worship|sports|drag)$/i,NOT=/\b(tennis|golf|basketball|soccer|hockey|football|baseball|softball|volleyball|lacrosse|pickleball|wrestling|AA|Al-Anon|Alcoholics|Narcotics|recovery|support|grief|worship|worship service|bible study|prayer (group|meeting))\b|\bvs\.? /i;
 const ALL=MU?U.filter(e=>e&&e.date>=td&&e.artists&&gname(e.genre)&&!/\b(bingo|trivia|karaoke|yoga|paint|craft|story ?time|workshop|class)\b/i.test(e.artists)&&!/^(support|worship|sports|family|community|recreation|volunteer|civic|drag)$/i.test(e.genre||'')):U.filter(e=>e&&e.date>=td&&e.artists&&!NO.test(e.genre||'')&&!NOT.test(e.artists));
 {const seen=new Map();ALL.forEach(e=>{const k=e.date+'|'+String(e.venue||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,14)+'|'+String(e.artists).toLowerCase().split(/[,:(]| w\/ | with | and /)[0].replace(/[^a-z0-9]/g,'').slice(0,14);const L0=seen.get(k)||[];const i=L0.findIndex(o=>!o.time||!e.time||o.time===e.time);if(i<0)L0.push(e);else if(!L0[i].time&&e.time)L0[i]=e;seen.set(k,L0)});ALL.length=0;seen.forEach(L0=>L0.forEach(e=>ALL.push(e)))}
 ALL.forEach(e=>{if(/^(paid|tba|tbd|varies|see site|n\/a)$/i.test(String(e.price||'').trim()))e.price=''});
 const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let ar=e=>area27(e.hood||e.venue);if(new Set(ALL.map(ar)).size<3)ar=e=>String(e.venue||'').split(' / ')[0];const areas={};ALL.forEach(e=>{const a=ar(e);if(a)areas[a]=(areas[a]||0)+1});
 const AR=Object.keys(areas).sort((x,y)=>(/^Nearby/.test(x)-/^Nearby/.test(y))||areas[y]-areas[x]);
 const gcount={};ALL.forEach(e=>{const n=gn(e);gcount[n]=(gcount[n]||0)+1});
 let L=[];try{L=STORIES.filter(s=>!MU||s.topic==='music'||/^nat-.*(tour|album|music)/.test(s.slug)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))}catch(_){}
 const tOpt=[['tonight',MU?'Tonight':'Today'],['tomorrow','Tomorrow'],['weekend','This weekend'],['week','Next 7 days'],['all','All upcoming']];
 host.innerHTML='<section id="music27" data-m27="'+K+'" aria-labelledby="m27h"><h1 id="m27h" style="font-size:clamp(34px,4vw,48px)!important">'+(MU?'Music':'Calendar')+'</h1>'+
  '<div class="ctl27" role="group" aria-label="Filter '+W1+'s">'+
  '<div class="dt27" role="group" aria-label="Date">'+tOpt.map(([k,t])=>'<button type="button" data-d="'+k+'" aria-pressed="'+(M27.d===k)+'">'+t+'</button>').join('')+'</div>'+
  '<div class="sel27"><label>Where<select data-k="a"><option value="">Everywhere</option>'+AR.map(a=>'<option'+(M27.a===a?' selected':'')+'>'+E(a)+'</option>').join('')+'</select></label>'+
  '<label>'+(MU?'Genre':'Category')+'<select data-k="g"><option value="">'+(MU?'All genres':'All categories')+'</option>'+GL.map(n=>gcount[n]?'<option value="'+E(n)+'"'+(M27.g===n?' selected':'')+'>'+E(n)+' ('+gcount[n]+')</option>':'').join('')+'</select></label>'+
  '<label>Pick a date<input type="date" data-k="dt" min="'+td+'" value="'+E(M27.dt)+'"></label>'+'<label class="q27">Search<input type="search" data-k="q" placeholder="'+(MU?'Search artist, venue, or show':'Search event, venue, or town')+'" value="'+E(M27.q)+'" autocomplete="off"></label></div></div>'+
  '<div class="pick27"></div><h2 class="lh">'+(MU?'Shows':'Events')+'</h2><div class="res27"></div>'+
  (MU&&L.length?'<section class="cov27" aria-labelledby="cov27h"><h2 id="cov27h" class="lh">Latest music coverage</h2>'+L.slice(0,6).map(s=>'<a class="row27" href="?story='+encodeURIComponent(s.slug)+'" data-story="'+E(s.slug)+'"><h3 style="font-size:20px!important">'+E(s.title)+'</h3>'+(s.dek?'<p>'+E(s.dek)+'</p>':'')+'</a>').join('')+'</section>':'')+
  '<p class="note27">Listings come from organizers’ public pages and are updated daily. Times and prices can change, so check with the venue before you go.</p></section>';
 const ctl=host.querySelector('.ctl27');
 const di=ctl.querySelector('input[type=date]');if(!CL)ctl.querySelectorAll('select,input').forEach(x=>x.style.setProperty('font-family','Geist,system-ui,sans-serif','important'));di.onchange=()=>{M27.dt=di.value;M27.n=150;if(M27.dt){M27.d='';ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed','false'))}else{M27.d='week';ctl.querySelector('[data-d=week]').setAttribute('aria-pressed','true')}draw()};
 ctl.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{M27.d=b.dataset.d;M27.auto=0;M27.dt='';di.value='';M27.n=150;ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});
 ctl.querySelectorAll('select').forEach(s=>s.onchange=()=>{M27[s.dataset.k]=s.value;M27.n=150;draw()});
 /* typing a search looks through every upcoming date, not just the next 7 days (owner, Dec 21, 2026); clearing it goes back */
 const wide=()=>{const on=!!qi.value.trim();if(on&&M27.d==='week'&&!M27.dt){M27.d='all';M27.auto=1}else if(!on&&M27.auto){if(M27.d==='all'&&!M27.dt)M27.d='week';M27.auto=0}else return;ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.d===M27.d&&!M27.dt)))};
 const qi=ctl.querySelector('input[type=search]');let qt;qi.oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>{M27.q=qi.value;wide();draw()},120)};
 host.querySelectorAll('.cov27 a[data-story]').forEach(a=>a.addEventListener('click',ev=>{if(!(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button)){ev.preventDefault();setTimeout(()=>{try{history.replaceState(history.state,'','?story='+encodeURIComponent(a.dataset.story))}catch(_){}},300)}}));
 const linkLabel=u=>'Event details';const aLab=e=>' aria-label="'+E('Event details: '+(e.artists||'')+(e.date?', '+new Date(e.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):''))+'"';
 const range=()=>{const n=new Date(),t=ymd(n),a=k=>ymd(new Date(n.getTime()+k*864e5));const dow=new Date(t+'T12:00:00').getDay();
  if(M27.dt)return [M27.dt,M27.dt];if(M27.d==='tonight')return [t,t];if(M27.d==='tomorrow')return [a(1),a(1)];if(M27.d==='weekend'){const fri=dow===0?a(-2):dow===6?a(-1):a(5-dow),sun=dow===0?t:dow===6?a(1):a(7-dow);return [fri<t?t:fri,sun]}if(M27.d==='week')return [t,a(6)];return [t,'9999']};
 const big=/garden|arena|center|centre|stadium|amphitheat|pavilion|hall|theat|ballroom|paramount|steel|terminal 5|beacon|apollo|town hall|ppac|showbox|moore|paramount|vets/i;
 function draw(){const [f,t]=range();const q=M27.q.trim().toLowerCase();
  const R2=ALL.filter(e=>e.date>=f&&e.date<=t&&(M27.g?gn(e)===M27.g:(MU||q||gn(e)!=='Volunteer'))&&(!M27.a||ar(e)===M27.a)&&(!q||(e.artists+' '+e.venue+' '+(e.hood||'')).toLowerCase().includes(q))).sort((a,b)=>a.date.localeCompare(b.date)||(window.__tm?(__tm(a.time)??9999)-(__tm(b.time)??9999):0));
  /* address keeps the choices */
  try{const u=new URLSearchParams();u.set('section',K);if(M27.dt)u.set('dt',M27.dt);else if(M27.d!=='week')u.set('d',M27.d);if(M27.g)u.set('g',M27.g);if(M27.a)u.set('a',M27.a);if(M27.q)u.set('q',M27.q);history.replaceState(history.state,'','?'+u.toString())}catch(_){}
  const pk=host.querySelector('.pick27');const tn=ALL.filter(e=>e.date===td);const p=null; /* no picks (owner, Dec 21, 2026) */
  pk.innerHTML=p&&!q&&!M27.g&&!M27.a?'<a class="pk27" href="'+E(p.url||'#')+'"><span class="k">Tonight’s pick</span><span class="t">'+E(p.artists)+'</span><span class="v">'+E([p.time||'Time not listed',p.venue,area27(p.hood)].filter(Boolean).join(' · '))+(p.price?' · '+E(p.price):'')+'</span><span class="go">'+linkLabel(p.url)+' →</span></a>':'';
  const box=host.querySelector('.res27');
  if(!R2.length){const act=[];if(M27.dt)act.push(['d',new Date(M27.dt+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric'})]);else if(M27.d!=='all')act.push(['d',tOpt.find(x=>x[0]===M27.d)[1]]);if(M27.g)act.push(['g',M27.g]);if(M27.a)act.push(['a',M27.a]);if(M27.q)act.push(['q','“'+M27.q+'”']);
   box.innerHTML='<div class="empty27"><p>No '+W1+'s match these filters.</p><div>'+act.map(([k,t])=>'<button type="button" data-x="'+k+'">'+E(t)+' ✕</button>').join('')+'<button type="button" data-x="all">Clear all</button></div></div>';
   box.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const k=b.dataset.x;if(k==='all'||k==='d'){M27.d='all';M27.dt='';di.value=''}if(k==='all'||k==='g')M27.g='';if(k==='all'||k==='a')M27.a='';if(k==='all'||k==='q'){M27.q='';qi.value=''}
    ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.d===M27.d)));ctl.querySelector('select[data-k=g]').value=M27.g;ctl.querySelector('select[data-k=a]').value=M27.a;draw()});return}
  const yr=new Date().getFullYear();let html='',d='';
  R2.slice(0,M27.n).forEach(e=>{if(e.date!==d){if(d)html+='</ul>';d=e.date;const x=new Date(e.date+'T12:00:00');
    html+='<h3 class="day27">'+x.toLocaleDateString('en-US',Object.assign({weekday:'long',month:'long',day:'numeric'},x.getFullYear()!==yr?{year:'numeric'}:{}))+'</h3><ul class="ul27">'}
   const cov=L.find(s=>{const nz=x=>String(x||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();const full=String(e.artists);const key=nz(full.includes(':')?full.split(':').slice(1).join(' '):full.split(/,| w\/ | with /)[0]);if(key.length<6||!(' '+nz(s.title)+' ').includes(' '+key+' '))return false;if(s.until&&s.until<e.date)return false;const vn=nz(String(e.venue||'').split(/[\/,(]/)[0]).replace(/^the /,'');if(vn.length<4)return false;const all=' '+nz(s.title+' '+(s.dek||'')+' '+(Array.isArray(s.body)?s.body.join(' '):s.body||''))+' ';return all.includes(' '+vn+' ')});
   html+='<li class="sh27"><span class="tm">'+E(e.time||(e.doors_time?'Doors '+e.doors_time:'Time not listed'))+'</span><span class="ar"><b>'+E(e.artists)+'</b><small>'+E([e.venue,area27(e.hood)].filter((x,i,a)=>x&&a.indexOf(x)===i).join(' · '))+(e.price?' · '+E(e.price):'')+(e.ticket_status==='sold_out'?' · Sold out':'')+'</small></span><span class="lk"><a href="'+E(e.url||'#')+'"'+aLab(e)+'>'+linkLabel(e.url)+'</a>'+(cov?'<a href="?story='+encodeURIComponent(cov.slug)+'" data-story="'+E(cov.slug)+'">Read our coverage</a>':'')+'</span></li>'});
  if(d)html+='</ul>';if(R2.length>M27.n)html+='<p class="more27w"><button type="button" class="mo27">Show more '+W1+'s</button></p>';box.innerHTML=html;{const mo=box.querySelector('.mo27');if(mo)mo.onclick=()=>{const y=scrollY;M27.n+=150;draw();scrollTo(0,y)}}
  box.querySelectorAll('a[data-story]').forEach(a=>a.addEventListener('click',ev=>{if(!(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button)){ev.preventDefault();setTimeout(()=>{try{history.replaceState(history.state,'','?story='+encodeURIComponent(a.dataset.story))}catch(_){}},300)}}))}
 draw()}
 return music27;
})() : (()=>{
const G27=[['Rock & Metal',/^(rock|metal|punk|goth|hard rock|hardcore|industrial)$/i],['Indie',/^(indie|alternative)$/i],['Pop',/^pop$/i],['Hip-Hop & R&B',/^(hip-hop|rap|r&b|soul|funk)$/i],['Electronic',/^(electronic|clubs?|dj|house|techno)$/i],['Jazz & Blues',/^(jazz|blues)$/i],['Classical & Opera',/^(classical|opera|choral|chamber)$/i],['Folk & Country',/^(folk|country|americana|bluegrass|acoustic)$/i],['Latin & World',/^(latin|world|reggae|afrobeats?)$/i],['Genre unlisted',/^(live|music|experimental|concert)$/i]];
const gname=g=>{for(const [n,r] of G27)if(r.test(g||''))return n;return null};
const M27S={music:{d:'week',g:'',a:'',q:'',dt:'',n:150},calendar:{d:'week',g:'',a:'',q:'',dt:'',n:150}};let M27=M27S.music;const M27init={};
const cname=(g,t)=>{g=String(g||'').toLowerCase();if(/\b(family|kids|children)\b/i.test(t||'')&&!/^(theater|stage)$/.test(g))return 'Family';if(/^(theater|stage|dance|comedy)$/.test(g))return 'Theater & Shows';if(/^(art|arts|film)$/.test(g))return 'Art & Film';if(g==='family')return 'Family';if(g==='festival')return 'Festivals';if(/^(talks|books)$/.test(g))return 'Talks & Books';if(/^(community|civic)$/.test(g))return 'Community';if(/^(recreation|fitness)$/.test(g))return 'Recreation';if(g==='volunteer')return 'Volunteer';if(gname(g)&&g!=='other')return 'Music';return 'More events'};
const C27=['Music','Theater & Shows','Art & Film','Festivals','Family','Talks & Books','Community','Recreation','Volunteer','More events'];const MQ0=new URLSearchParams(location.search);
function music27(){let v='';try{v=STATE.view}catch(_){}const K=cur==='Music'?'music':cur==='Calendar'?'calendar':'';if(v!=='cal'||!K){return}const MU=K==='music';M27=M27S[K];const gn=MU?e=>gname(e.genre):e=>cname(e.genre,e.artists);const GL=MU?G27.map(x=>x[0]):C27;const W1=MU?'show':'event';
 const host=document.getElementById('view');if(!host)return;R.classList.add('music27');
 if(!M27init[K]){M27init[K]=true;const u=MQ0;if(u.get('section')===K)['d','g','a','q','dt'].forEach(k=>{if(u.get(k))M27[k]=u.get(k)});if(M27.dt)M27.d=''}
 {const ex=host.querySelector('#music27');if(ex&&ex.dataset.m27===K)return}
 let U=[];try{U=up}catch(_){}const td=ymd(new Date());
 const NO=/^(support|worship|sports|drag)$/i,NOT=/\b(basketball|soccer|hockey|football|baseball|softball|volleyball|lacrosse|pickleball|wrestling|AA|Al-Anon|Alcoholics|Narcotics|recovery|support|grief|worship|worship service|bible study|prayer (group|meeting))\b|\bvs\.? /i;
 const ALL=dedupeEvents(MU?U.filter(e=>e&&e.date>=td&&e.artists&&gname(e.genre)&&!/\b(bingo|trivia|karaoke|yoga|paint|craft|story ?time|workshop|class)\b/i.test(e.artists)&&!/^(support|worship|sports|family|community|recreation|volunteer|civic|drag)$/i.test(e.genre||'')):U.filter(e=>e&&e.date>=td&&e.artists&&!NO.test(e.genre||'')&&!NOT.test(e.artists)));
 ALL.forEach(e=>{if(/^(paid|tba|tbd|varies|see site|n\/a)$/i.test(String(e.price||'').trim()))e.price=''});
 const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let ar=e=>area27(e.hood||e.venue);if(new Set(ALL.map(ar)).size<3)ar=e=>String(e.venue||'').split(' / ')[0];const areas={};ALL.forEach(e=>{const a=ar(e);if(a)areas[a]=(areas[a]||0)+1});
 const AR=Object.keys(areas).sort((x,y)=>(/^Nearby/.test(x)-/^Nearby/.test(y))||areas[y]-areas[x]);
 const gcount={};ALL.forEach(e=>{const n=gn(e);gcount[n]=(gcount[n]||0)+1});
 let L=[];try{L=STORIES.filter(s=>!MU||s.topic==='music'||/^nat-.*(tour|album|music)/.test(s.slug)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))}catch(_){}
 const tOpt=[['tonight',MU?'Tonight':'Today'],['tomorrow','Tomorrow'],['weekend','This weekend'],['week','Next 7 days'],['all','All upcoming']];
 host.innerHTML='<section id="music27" data-m27="'+K+'" aria-labelledby="m27h"><h1 id="m27h" style="font-size:clamp(34px,4vw,48px)!important">'+(MU?'Music':'Calendar')+'</h1>'+
  '<div class="ctl27" role="group" aria-label="Filter '+W1+'s">'+
  '<div class="dt27" role="group" aria-label="Date">'+tOpt.map(([k,t])=>'<button type="button" data-d="'+k+'" aria-pressed="'+(M27.d===k)+'">'+t+'</button>').join('')+'</div>'+
  '<div class="sel27"><label>Where<select data-k="a"><option value="">Everywhere</option>'+AR.map(a=>'<option'+(M27.a===a?' selected':'')+'>'+E(a)+'</option>').join('')+'</select></label>'+
  '<label>'+(MU?'Genre':'Category')+'<select data-k="g"><option value="">'+(MU?'All genres':'All categories')+'</option>'+GL.map(n=>gcount[n]?'<option value="'+E(n)+'"'+(M27.g===n?' selected':'')+'>'+E(n)+' ('+gcount[n]+')</option>':'').join('')+'</select></label>'+
  '<label>Pick a date<input type="date" data-k="dt" min="'+td+'" value="'+E(M27.dt)+'"></label>'+'<label class="q27">Search<input type="search" data-k="q" placeholder="'+(MU?'Search artist, venue, or show':'Search event, venue, or town')+'" value="'+E(M27.q)+'" autocomplete="off"></label></div></div>'+
  '<div class="pick27"></div><h2 class="lh">'+(MU?'Shows':'Events')+'</h2><div class="res27"></div>'+
  (MU&&L.length?'<section class="cov27" aria-labelledby="cov27h"><h2 id="cov27h" class="lh">Latest music coverage</h2>'+L.slice(0,6).map(s=>'<a class="row27" href="?story='+encodeURIComponent(s.slug)+'" data-story="'+E(s.slug)+'"><h3 style="font-size:20px!important">'+E(s.title)+'</h3>'+(s.dek?'<p>'+E(s.dek)+'</p>':'')+'</a>').join('')+'</section>':'')+
  '<p class="note27">Listings come from organizers’ public pages and are updated daily. Times and prices can change, so check with the venue before you go.</p></section>';
 const ctl=host.querySelector('.ctl27');
 const shortcuts=[];
 if(!MU && document.querySelector('a[href="/major-events/"]'))shortcuts.push(['/major-events/','Major Events & Tickets']);
 if(MU && document.getElementById('music-links'))shortcuts.push(['/#music-links','Seattle bands']);
 if(shortcuts.length){
   const links=document.createElement('div');links.className='edition-links';
   for(const [href,title] of shortcuts){const a=document.createElement('a');a.href=href;a.textContent=title;links.append(a)}
   ctl.before(links);
 }
 const di=ctl.querySelector('input[type=date]');if(!CL)ctl.querySelectorAll('select,input').forEach(x=>x.style.setProperty('font-family','Geist,system-ui,sans-serif','important'));di.onchange=()=>{M27.dt=di.value;M27.n=150;if(M27.dt){M27.d='';ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed','false'))}else{M27.d='week';ctl.querySelector('[data-d=week]').setAttribute('aria-pressed','true')}draw()};
 ctl.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{M27.d=b.dataset.d;M27.auto=0;M27.dt='';di.value='';M27.n=150;ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});
 ctl.querySelectorAll('select').forEach(s=>s.onchange=()=>{M27[s.dataset.k]=s.value;M27.n=150;draw()});
 /* typing a search looks through every upcoming date, not just the next 7 days (owner, Dec 21, 2026); clearing it goes back */
 const wide=()=>{const on=!!qi.value.trim();if(on&&M27.d==='week'&&!M27.dt){M27.d='all';M27.auto=1}else if(!on&&M27.auto){if(M27.d==='all'&&!M27.dt)M27.d='week';M27.auto=0}else return;ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.d===M27.d&&!M27.dt)))};
 const qi=ctl.querySelector('input[type=search]');let qt;qi.oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>{M27.q=qi.value;wide();draw()},120)};
 host.querySelectorAll('.cov27 a[data-story]').forEach(a=>a.addEventListener('click',ev=>{if(!(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button)){ev.preventDefault();setTimeout(()=>{try{history.replaceState(history.state,'','?story='+encodeURIComponent(a.dataset.story))}catch(_){}},300)}}));
 const linkLabel=u=>'Event details';
 const range=()=>{const n=new Date(),t=ymd(n),a=k=>shiftDay(t,k);const dow=new Date(t+'T12:00:00').getDay();
  if(M27.dt)return [M27.dt,M27.dt];if(M27.d==='tonight')return [t,t];if(M27.d==='tomorrow')return [a(1),a(1)];if(M27.d==='weekend'){const fri=dow===0?a(-2):dow===6?a(-1):a(5-dow),sun=dow===0?t:dow===6?a(1):a(7-dow);return [fri<t?t:fri,sun]}if(M27.d==='week')return [t,a(6)];return [t,'9999']};
 const big=/garden|arena|center|centre|stadium|amphitheat|pavilion|hall|theat|ballroom|paramount|steel|terminal 5|beacon|apollo|town hall|ppac|showbox|moore|paramount|vets/i;
 function draw(){const [f,t]=range();const q=M27.q.trim().toLowerCase();
  const R2=ALL.filter(e=>e.date>=f&&e.date<=t&&(M27.g?gn(e)===M27.g:(MU||q||gn(e)!=='Volunteer'))&&(!M27.a||ar(e)===M27.a)&&(!q||(e.artists+' '+e.venue+' '+(e.hood||'')).toLowerCase().includes(q))).sort((a,b)=>a.date.localeCompare(b.date)||((eventTime(a.time)??9999)-(eventTime(b.time)??9999)));
  /* address keeps the choices */
  try{const u=new URLSearchParams();u.set('section',K);if(M27.dt)u.set('dt',M27.dt);else if(M27.d!=='week')u.set('d',M27.d);if(M27.g)u.set('g',M27.g);if(M27.a)u.set('a',M27.a);if(M27.q)u.set('q',M27.q);history.replaceState(history.state,'','?'+u.toString())}catch(_){}
  const pk=host.querySelector('.pick27');const tn=ALL.filter(e=>e.date===td);const p=null; /* no picks (owner, Dec 21, 2026) */
  pk.innerHTML=p&&!q&&!M27.g&&!M27.a?'<a class="pk27" href="'+E(p.url||'#')+'"><span class="k">Tonight’s pick</span><span class="t">'+E(p.artists)+'</span><span class="v">'+E([p.time||'Time not listed',p.venue,area27(p.hood)].filter(Boolean).join(' · '))+(p.price?' · '+E(p.price):'')+'</span><span class="go">'+linkLabel(p.url)+' →</span></a>':'';
  const box=host.querySelector('.res27');
  if(!R2.length){const act=[];if(M27.dt)act.push(['d',new Date(M27.dt+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric'})]);else if(M27.d!=='all')act.push(['d',tOpt.find(x=>x[0]===M27.d)[1]]);if(M27.g)act.push(['g',M27.g]);if(M27.a)act.push(['a',M27.a]);if(M27.q)act.push(['q','“'+M27.q+'”']);
   box.innerHTML='<div class="empty27"><p>No '+W1+'s match these filters.</p><div>'+act.map(([k,t])=>'<button type="button" data-x="'+k+'">'+E(t)+' ✕</button>').join('')+'<button type="button" data-x="all">Clear all</button></div></div>';
   box.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const k=b.dataset.x;if(k==='all'||k==='d'){M27.d='all';M27.dt='';di.value=''}if(k==='all'||k==='g')M27.g='';if(k==='all'||k==='a')M27.a='';if(k==='all'||k==='q'){M27.q='';qi.value=''}
    ctl.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.d===M27.d)));ctl.querySelector('select[data-k=g]').value=M27.g;ctl.querySelector('select[data-k=a]').value=M27.a;draw()});return}
  const yr=new Date().getFullYear();let html='',d='';
  R2.slice(0,M27.n).forEach(e=>{if(e.date!==d){if(d)html+='</ul>';d=e.date;const x=new Date(e.date+'T12:00:00');
    html+='<h3 class="day27">'+x.toLocaleDateString('en-US',Object.assign({weekday:'long',month:'long',day:'numeric'},x.getFullYear()!==yr?{year:'numeric'}:{}))+'</h3><ul class="ul27">'}
   const cov=L.find(s=>{const nz=x=>String(x||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();const full=String(e.artists);const key=nz(full.includes(':')?full.split(':').slice(1).join(' '):full.split(/,| w\/ | with /)[0]);if(key.length<6||!(' '+nz(s.title)+' ').includes(' '+key+' '))return false;if(s.until&&s.until<e.date)return false;const vn=nz(String(e.venue||'').split(/[\/,(]/)[0]).replace(/^the /,'');if(vn.length<4)return false;const all=' '+nz(s.title+' '+(s.dek||'')+' '+(Array.isArray(s.body)?s.body.join(' '):s.body||''))+' ';return all.includes(' '+vn+' ')});
   html+='<li class="sh27"><span class="tm">'+E(e.time||(e.doors_time?'Doors '+e.doors_time:'Time not listed'))+'</span><span class="ar"><b>'+E(e.artists)+'</b><small>'+E([e.venue,area27(e.hood)].filter((x,i,a)=>x&&a.indexOf(x)===i).join(' · '))+(e.price?' · '+E(e.price):'')+(e.ticket_status==='sold_out'?' · Sold out':'')+'</small></span><span class="lk"><a href="'+E(e.url||e.source_url||'#')+'">'+linkLabel(e.url)+'</a>'+(cov?'<a href="?story='+encodeURIComponent(cov.slug)+'" data-story="'+E(cov.slug)+'">Read our coverage</a>':'')+'</span></li>'});
  if(d)html+='</ul>';if(R2.length>M27.n)html+='<p class="more27w"><button type="button" class="mo27">Show more '+W1+'s</button></p>';box.innerHTML=html;{const mo=box.querySelector('.mo27');if(mo)mo.onclick=()=>{const y=scrollY;M27.n+=150;draw();scrollTo(0,y)}}
  box.querySelectorAll('a[data-story]').forEach(a=>a.addEventListener('click',ev=>{if(!(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button)){ev.preventDefault();setTimeout(()=>{try{history.replaceState(history.state,'','?story='+encodeURIComponent(a.dataset.story))}catch(_){}},300)}}))}
 draw()}
 return music27;
})();
function nohelp(){let v='';try{v=STATE.view}catch(_){}if(v==='help'&&(!(ED.town||ED.statewide)||(!window.vHelp&&document.readyState==='complete'))){try{go('front')}catch(_){}}}
function week(){nohelp();let v='';try{v=STATE.view}catch(_){}if(v!=='front'||document.querySelector('.jtwk')||typeof jtWeek!=='function')return;const host=document.getElementById('view');if(!host)return;
 const s=document.createElement('section');s.className='box jtwk t27wk';s.innerHTML='<div class="bh"><b>This week</b><span>next 7 days</span></div><div id="jtWeek">'+jtWeek()+'</div><div style="padding:10px 14px"><button class="nb" data-go="cal">Full calendar →</button></div>';
 const b=document.getElementById('beyond');host.insertBefore(s,b||null)}
function labels(){music27();news27();week();try{layout()}catch(_){}document.querySelectorAll('#whatsOn .wo-r').forEach(r=>{const t=r.firstElementChild;if(t&&t.textContent.trim()==='TBA')t.textContent=''});
 const wk=document.querySelector('.jtwk .bh b');if(wk){const n=[...wk.childNodes].filter(x=>x.nodeType===3);n.forEach(x=>{if(/\S/.test(x.textContent)&&x.textContent.trim()!=='This week')x.textContent=' This week'})}
 document.querySelectorAll('.jtwk button,.jtwk a,.wo-f a').forEach(a=>{if(/^full .*calendar/i.test(a.textContent.trim())&&a.textContent.trim()!=='Full calendar →')a.textContent='Full calendar →'});
 const hm=document.querySelector('#hlBox .hlmore');if(hm&&!hm.dataset.t27){hm.dataset.t27='1';hm.click()}
const set=(el,t)=>{if(el&&el.firstChild&&el.textContent.trim()!==t){const n=[...el.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(n)n.textContent=t;else el.textContent=t}};
 const h=document.querySelector('.cvside .sea-h');if(h){set(h.querySelector('b'),'News');const a=h.querySelector('button,a');if(a)set(a,'All stories →')}
 const hb=document.querySelector('#hlBox .bh b');if(hb)set(hb,'Headlines')}
function pool2(){let P=[];try{P=window.jtEvPool?jtEvPool():[]}catch(_){}let U=[];try{U=up}catch(_){}const td=ymd(new Date());const have=new Set(P.map(x=>String(x.bigText||'').toLowerCase()));
 const SK=/^(worship|support|sports|drag|recreation|community|volunteer|civic|family|fitness)$/i;
 U.filter(e=>e&&e.date>=td&&e.artists&&!SK.test(e.genre||'')).slice(0,80).forEach(e=>{const t=String(e.artists).trim();if(have.has(t.toLowerCase()))return;have.add(t.toLowerCase());P.push({bigText:t,name:e.venue||'',when:e.time||'',href:e.url||'#',ext:1,ev:e})});return P}
let R27sig='';
function fitRails(){const box=document.getElementById('rails27'),w=document.querySelector('.wrap'),c=document.getElementById('main27')||document.getElementById('view');if(!box||!w||!c)return;
 if(document.getElementById('night-scene')){/* the crime page holds Crime Watch only (owner, Dec 21, 2026) */['max-width','margin-left','margin-right'].forEach(k=>c.style.removeProperty(k));box.style.setProperty('display','none','important');return}
 if(R.hasAttribute('data-p1')){/* page one is the Music page: no side cards (owner, Dec 21, 2026) */['max-width','margin-left','margin-right'].forEach(k=>c.style.removeProperty(k));box.style.setProperty('display','none','important');return}
 const W=w.getBoundingClientRect();if(innerWidth<900||W.width<760){c.style.removeProperty('max-width');box.style.setProperty('display','none','important');return}
 const want=Math.round(Math.max(150,Math.min(250,W.width*.17)));c.style.setProperty('max-width',Math.round(W.width-2*(want+30))+'px','important');c.style.setProperty('margin-left','auto','important');c.style.setProperty('margin-right','auto','important');
 const M=c.getBoundingClientRect();const gl=M.left-W.left-16,gr=W.right-M.right-16;const cw=Math.min(250,gl,gr);
 if(cw<140){box.style.setProperty('display','none','important');return}box.style.setProperty('display','block','important');box.style.visibility='visible';
 const l=box.querySelector('.l'),r=box.querySelector('.r');
 l.style.setProperty('width',cw+'px','important');r.style.setProperty('width',cw+'px','important');
 l.style.setProperty('left',Math.max(6,gl-cw)+'px','important');l.style.setProperty('right','auto','important');
 r.style.setProperty('right',Math.max(6,gr-cw)+'px','important');r.style.setProperty('left','auto','important')}
addEventListener('resize',()=>{clearTimeout(fitRails.t);fitRails.t=setTimeout(fitRails,120)});
/* The side rails are measured against the content column. Re-measure when fonts, the page load, or the column's own size settles,
   so the first paint never leaves the rails over the center (the calendar loads after the first measure). */
let RO27=null,ROc=null;
function watchRails(){try{const w=document.querySelector('.wrap'),c=document.getElementById('main27')||document.getElementById('view');
 if(!w||!c||!('ResizeObserver' in window))return;
 if(!RO27){RO27=new ResizeObserver(()=>{clearTimeout(fitRails.t);fitRails.t=setTimeout(fitRails,40)})}
 if(RO27.__w!==w){RO27.observe(w);RO27.__w=w}
 if(ROc!==c){if(ROc)RO27.unobserve(ROc);RO27.observe(c);ROc=c}}catch(_){}}
function refitRails(){try{watchRails();const box=document.getElementById('rails27');if(box){R27sig='';rails27()}else fitRails()}catch(_){}}
addEventListener('load',refitRails);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refitRails);
[300,1200,2600].forEach(ms=>setTimeout(refitRails,ms));
function rails27(){/* music site: no event cards beside the page */if(window.MUSIC27)return;const w=document.querySelector('.wrap');if(!w)return;let box=document.getElementById('rails27');
 const P=pool2();
 const anchor=(!ED.town&&document.getElementById('hero27'))||document.getElementById('main27')||document.getElementById('view');if(!anchor)return;
 const top=Math.max(0,Math.round(anchor.getBoundingClientRect().top-w.getBoundingClientRect().top));
 /* size from the content column, not the whole page: the rails themselves must not make the page taller */
 const col=document.getElementById('main27')||document.getElementById('view');const H=Math.max(600,Math.round((col?col.getBoundingClientRect().bottom:w.getBoundingClientRect().bottom)-w.getBoundingClientRect().top)-top-40);const per=Math.max(1,Math.floor((H+12)/162));const n=Math.min(P.length,per*2);
 const sig=top+'|'+per+'|'+P.length;if(box&&R27sig===sig){fitRails();return}R27sig=sig;
 if(!box){box=document.createElement('div');box.id='rails27';box.setAttribute('aria-label','Events');box.style.visibility='hidden';box.innerHTML='<div class="c l"></div><div class="c r"></div>';w.appendChild(box)}
 watchRails();
 box.style.top=top+'px';fitRails();
 if(typeof C.rails==='function'){box.classList.add('ii27');C.rails(box.querySelector('.l'),box.querySelector('.r'),P);return}
 const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const card=e=>{const ev=e.ev||{};const d=ev.date?new Date(ev.date+'T12:00:00'):null;const when=[d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'',ev.time||e.when||''].filter(Boolean).join(' · ');
  if(ED.local)return '<a class="t27ev" href="'+E(e.href||'#')+'"><span class="w">'+E(when)+'</span><span class="t">'+E(e.bigText)+'</span></a>'
  const g='Event details →';
  return '<a class="t27ev" href="'+E(e.href||'#')+'"><span class="w">'+E(when)+'</span><span class="t">'+E(e.bigText)+'</span><span class="f"><span class="v">'+E([e.name,ev.hood].filter(Boolean).join(' · '))+'</span><span class="g">'+g+'</span></span></a>'};
 const L=[],Rr=[];P.slice(0,n).forEach((e,i)=>(i%2?Rr:L).push(card(e)));
 box.querySelector('.l').innerHTML=L.join('');box.querySelector('.r').innerHTML=Rr.join('')}
function rails(){let P=pool2();if(!P.length)return;
 const H=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const K=x=>'title:'+String(x||'').replace(/\s+/g,' ').trim().toLowerCase();
 const spots=[...document.querySelectorAll('.lsrow .lspot')];const used=new Set();
 spots.forEach(sp=>{const a=sp.querySelector('a[id]');if(a&&a.querySelector('.t27ev')&&a.dataset.promoKey)used.add(a.dataset.promoKey)});
 spots.forEach(sp=>{const a=sp.querySelector('a[id]')||sp.querySelector('a');if(!a||a.querySelector('.t27ev'))return;
  let e=null;const k0=a.dataset.promoKey;if(k0&&!used.has(k0))e=P.find(x=>K(x.bigText)===k0);
  if(!e)e=P.find(x=>!used.has(K(x.bigText)));if(!e)return;const key=K(e.bigText);used.add(key);
  const ev=e.ev||{};const d=ev.date?new Date(ev.date+'T12:00:00'):null;
  const when=[d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'',ev.time||e.when||''].filter(Boolean).join(' · ');
  sp.classList.remove('t-st','t-ad','t-adimg');sp.classList.add('t-mu');sp.dataset.frozen='1';
  a.dataset.promoKey=key;a.href=e.href||'#';if(e.ext){a.target='_blank';a.rel='noopener'}a.removeAttribute('data-story');a.setAttribute('aria-label',e.bigText||'');
  if(ED.local)a.innerHTML='<span class="t27ev"><span class="w">'+H(when)+'</span><span class="t">'+H(e.bigText)+'</span></span>';
  else a.innerHTML='<span class="t27ev"><span class="w">'+H(when)+'</span><span class="t">'+H(e.bigText)+'</span><span class="f"><span class="v">'+H([e.name,ev.hood].filter(Boolean).join(' · '))+'</span><span class="g">'+'Event details →'+'</span></span></span>'})}

const HBG=['bg42-wireframe-terrain','bg44-particle-field','bg46-lidar-scan','bg50-orbit-lines','bg41-data-mesh','bg45-glass-panels'];
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
function dedupe(){const hb=document.getElementById('hlBox');if(hb){const vis=[...hb.querySelectorAll('a.hlr')].some(a=>!/^\?story=/.test(a.getAttribute('href')||''));hb.style.setProperty('display',vis?'':'none',vis?'':'important')}
const h=document.getElementById('hero27');const lead=h&&h.dataset.story;
 document.querySelectorAll('.cvside .sea-g [data-story]').forEach(b=>{if(lead&&b.dataset.story===lead)b.style.setProperty('display','none','important');
  if(false){b.dataset.b27='1';b.style.setProperty('background-image','linear-gradient(90deg,rgba(12,14,18,.96) 35%,rgba(12,14,18,.6)),url(/img/bg27/'+BG[hash(b.dataset.story)%BG.length]+'.jpg)','important');b.style.setProperty('background-size','cover','important');b.style.setProperty('background-position','center','important')}})}
/* backgrounds for the flipping boxes */
const BG=['bg41-data-mesh','bg42-wireframe-terrain','bg43-graphite-gradient','bg44-particle-field','bg45-glass-panels','bg46-lidar-scan','bg47-liquid-chrome','bg48-aurora-edge','bg49-led-dot-matrix','bg50-orbit-lines'];
let bi=Math.floor(Math.random()*BG.length),bi_=bi+3;
function dress(){return;document.querySelectorAll('.bp:not([data-b27]),.ep.os:not([data-b27]),.lspot .ep:not([data-b27])').forEach(el=>{el.dataset.b27='1';el.style.setProperty('--b27','url(/img/bg27/'+BG[bi++%BG.length]+'.jpg)')})}
  const eventTime=window.__tm||function(t){t=String(t||"").trim().toLowerCase();if(!t)return null;if(/^noon\b/.test(t))return 720;if(/^midnight\b/.test(t))return 0;var m=/^(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/.exec(t);if(!m)return null;var h=+m[1],mi=+(m[2]||0);if(h>23||mi>59)return null;if(m[3]){if(h<1||h>12)return null;h=h%12+(m[3][0]==="p"?12:0)}else if(!m[2])return null;return h*60+mi};
  const norm=x=>String(x||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  function dedupeEvents(rows){
    const seen=new Map();
    for(const e of rows){
      const title=norm(e.artists).replace(/^aliciakeys(?=hellskitchen)/,'').replace(/^(dj)?trivianight$/,'trivia').replace(/^djtrivia$/,'trivia');
      const key=e.date+'|'+norm(e.venue)+'|'+norm(e.hood||e.address||'')+'|'+title;
      const raw=String(e.time||'').trim();let time=raw.toLowerCase();
      const m=eventTime(raw);if(m!=null)time=String(m);
      const times=seen.get(key)||new Map();
      if(time){times.delete('');if(!times.has(time))times.set(time,e)}else if(!times.size)times.set('',e);
      seen.set(key,times);
    }
    return Array.from(seen.values()).flatMap(times=>Array.from(times.values()));
  }

const go_=()=>{build();try{const m=SEC0;if(m&&!STORY0){const b=[...document.querySelectorAll('#nav .nb27')].find(x=>x.dataset.k===m);if(b){const f=()=>b.click();setTimeout(f,0);setTimeout(()=>{let v='';try{v=STATE.view}catch(_){}if(v==='front')f()},900)}}}catch(_){}new MutationObserver(L=>{if(L.every(x=>{const t=x.target.nodeType===1?x.target:x.target.parentElement;return t&&t.closest&&t.closest('.lsrow,#rails27,.nb-clock,[data-clock]')}))return;clearTimeout(go_.t);go_.t=setTimeout(build,60)}).observe(document.body,{childList:true,subtree:true})};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go_):go_();
})();
/* Article "← Back": if the reader opened this story from a page on this site, step back through history, so the
   page, filters and scroll come back exactly as with the browser's Back button. The marker lives in the history
   entry, so it still works after Forward. Opened from a bookmark or a shared link, the button keeps its old behavior.
   After any Back to a list, keyboard focus returns to the story the reader came from. */
(function(){let lastRead=null,inRead=false;
setInterval(()=>{try{inRead=STATE.view==='read';if(inRead)lastRead=STATE.story}catch(_){}},250);
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-story]');if(!a||a.closest('article.reader button.back')||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const s=a.dataset.story;
 setTimeout(()=>{try{const h=history.state;if(h&&h.ep&&h.view==='read'&&h.story===s&&STATE.view==='read'&&STATE.story===s)history.replaceState(Object.assign({},h,{t27in:1}),'')}catch(_){}},0)},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('article.reader button.back');if(!b)return;const h=history.state;let st='';try{st=STATE.story}catch(_){}
 if(!(h&&h.ep&&h.t27in&&h.view==='read'&&h.story===st))return;e.preventDefault();e.stopImmediatePropagation();history.back()},true);
addEventListener('popstate',()=>{const was=inRead,s=lastRead;if(!was||!s)return;
 /* big lists can redraw after the first try: retry while focus is still unclaimed (or sits on a stale copy) */
 const put=()=>{let v='';try{v=STATE.view}catch(_){}if(v==='read')return;const fe=document.activeElement;if(fe&&fe!==document.body&&document.contains(fe)&&!(fe.dataset&&fe.dataset.story===s))return;
  const L=[...(document.getElementById('main27')||document.getElementById('view')||document).querySelectorAll('[data-story="'+CSS.escape(s)+'"]')].filter(x=>x.offsetParent);const a=L.find(x=>{const r=x.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight})||L[0];if(a&&fe!==a)a.focus({preventScroll:true})};
 [450,900,1600,2600].forEach(t=>setTimeout(put,t))})})();

/* Business Directory: a small link in the top strip that opens the directory */
(()=>{const add=()=>{const bar=document.querySelector('.clsbar.top');if(!bar||bar.querySelector('.biz27'))return;const a=document.createElement('a');a.className='biz27';a.href='#';a.textContent=window.MUSIC27?'Music Directory':'Business Directory';a.addEventListener('click',e=>{e.preventDefault();const d=document.querySelector('button[data-dir]')||document.getElementById('dirNb');if(d)d.click()});const u=bar.querySelector('.upd27');bar.insertBefore(a,u||null)};
new MutationObserver(add).observe(document.documentElement,{childList:true,subtree:true});add()})();

/* Keep the direct publisher email as a fallback when native dialogs are unavailable. */
function setupSeattleContact(link){
 if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const address=link.getAttribute('href');
 const trigger=document.createElement('button');
 trigger.type='button';
 trigger.className=link.className;
 trigger.textContent=link.textContent;
 trigger.style.cursor='pointer';
 trigger.setAttribute('aria-haspopup','dialog');
 link.replaceWith(trigger);
 trigger.addEventListener('click',()=>{
  let box=document.getElementById('seaContact27');
  if(!box){
   box=document.createElement('dialog');
   box.id='seaContact27';
   box.setAttribute('aria-labelledby','seaContactTitle');
   box.setAttribute('aria-describedby','seaContactHint');
   box.innerHTML=`<style>
    #seaContact27{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(450px,94vw);max-width:none;max-height:88vh;overflow:auto;padding:0;border:1px solid #987e52;border-radius:10px;background:#0b192c;color:#fff8e8;box-shadow:0 12px 56px #0009;font:16px/1.45 system-ui,sans-serif;text-transform:none;letter-spacing:normal;text-align:left}
    #seaContact27::backdrop{background:rgba(3,9,19,.74)}
    #seaContact27 .seaPanel{padding:clamp(16px,4vw,24px)}
    #seaContact27 .seaLine{display:flex;justify-content:space-between;align-items:center;gap:8px}
    #seaContactTitle{font:700 clamp(22px,5vw,28px)/1.15 Georgia,serif;color:#fff4d9}
    #seaContact27 button{cursor:pointer;color:#fff4d9;background:none;border:1px solid #ffffff50;border-radius:50%;font:26px/1 system-ui,sans-serif;width:44px;height:44px;flex:none;padding:0}
    #seaContactHint{margin:10px 0 18px;color:#dee7f0;font:16px/1.45 system-ui,sans-serif}
    #seaContact27 a{display:flex;align-items:center;justify-content:space-between;box-sizing:border-box;min-height:54px;padding:12px 16px;margin:10px 0;border-radius:6px;background:#f8efd9;color:#0b192c!important;text-decoration:none!important;font:700 18px/1.35 system-ui,sans-serif;letter-spacing:normal;text-transform:none}
    #seaContact27 a::after{content:'↗';margin-left:8px}
    #seaContact27 a:hover{background:#fff}
    #seaContact27 :focus-visible{outline:3px solid #eebb62;outline-offset:3px}
    #seaContact27 .seaAddress{margin-top:16px;color:#f6e3ba;font:15px/1.4 system-ui,sans-serif;overflow-wrap:anywhere;user-select:all}
   </style><div class="seaPanel"><div class="seaLine"><div id="seaContactTitle" role="heading" aria-level="2">Contact the Publisher</div><button type="button" aria-label="Close">×</button></div>
   <div id="seaContactHint">Choose a topic to open an email draft. Sign in if prompted.</div>
   <div class="seaTopics"></div><div class="seaAddress"></div></div>`;
   box.querySelector('.seaAddress').textContent=address.slice(7);
   const topics=box.querySelector('.seaTopics');
   for(const label of ['Advertising inquiry','Correction request','Something else']){
    const option=document.createElement('a');
    option.textContent=label;
    option.href=address+'?subject='+encodeURIComponent(label+' — The Guitar Doug Report');
    topics.appendChild(option);
   }
   box.querySelector('button').addEventListener('click',()=>box.close());
   box.addEventListener('click',e=>{if(e.target===box)box.close()});
   document.body.appendChild(box);
  }
  if(!box.open)box.showModal();
 });
}

/* Top navigation uses the local contact label on both Seattle domains. */
(()=>{const ed=window.EDITION27||{};const home=location.pathname.indexOf('/ghost/')===0?'/ghost/':'/';
const add=()=>{const bar=document.querySelector('.clsbar.top');if(!bar||bar.querySelector('.nav27x'))return;const w=document.createElement('span');w.className='nav27x';
w.innerHTML='<a class="nx" href="'+home+'">← Home</a>'+(ed.network?'<a class="nx" href="'+ed.network.url+'">'+ed.network.name+'</a>':'')+'<a class="nx nxc">Contact the Publisher</a>';
const contact=w.querySelector('.nxc');
if(ed.contact)contact.href='mailto:'+ed.contact;else contact.href='/standards/';
if(ed.network){const label=document.createElement('span');label.className='nxl';label.textContent=': '+ed.network.name;contact.appendChild(label)}
if(ed.local&&ed.contact)setupSeattleContact(contact);
bar.insertBefore(w,bar.firstChild)};
new MutationObserver(add).observe(document.documentElement,{childList:true,subtree:true});add()})();

/* "Support local media" line above the masthead, small type (owner's wording, Dec 14, 2026) */
(()=>{const add=()=>{if(document.querySelector('.sup27'))return true;const m=document.querySelector('.wrap > header.mast');if(!m)return false;const p=document.createElement('p');p.className='sup27';return true};
if(!add()){const o=new MutationObserver(()=>{if(add())o.disconnect()});o.observe(document.documentElement,{childList:true,subtree:true})}})();

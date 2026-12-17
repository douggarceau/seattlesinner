/* Entertainment News (owner directive, Dec 17, 2026). Shared by the editions.
   Two news sections: News (regular news, each site's own rules) and Entertainment News.
   Entertainment News: plain list rows, newest first, headlines only until clicked, grouped in dropdowns by topic
   (Music, Shows and Theater, Film, Arts and Culture, Food and Drink, Nightlife, Family and Holidays; empty groups hidden).
   A top-row tab "Entertainment News" sits right after News, and a small Entertainment News block follows the
   front-page News block. Nothing is deleted: every story stays in All Stories and its own tab.
   Site settings: window.ENT27C = {tz, kw (also read stories filed as topic "news" by their wording), newsOut (drop
   entertainment stories from the regular News list and the front-page News block), front (items in the front block)} */
(function(){
var C=window.ENT27C||{};
var SEC=/[?&]section=entertainment\b/.test(location.search)&&!/[?&]story=/.test(location.search);
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function today(){try{return new Intl.DateTimeFormat('sv-SE',{timeZone:C.tz||'America/New_York'}).format(new Date())}catch(e){return new Date().toISOString().slice(0,10)}}
function fd(d){try{return new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'})}catch(e){return d||''}}
var GROUPS=['Music','Shows and Theater','Film','Arts and Culture','Food and Drink','Nightlife','Family and Holidays'];
var OUT=/^(crime|politics|streets|tech|jobs|weather|obits?)$/i;
var NOSLUG=/^(tech-|get-the-app|today-(and-tonight|on-the-island)-|pol-|crime-)/;
var FILM=/\b(film|films|movie|movies|cinema|screens?|screening|premieres?|newportfilm)\b/i;
var STAGE=/\b(theat(er|re)|ballet|nutcracker|musical|broadway|radio play|play\b|plays at|comedy|comedian|laugh|ppac|performing arts|cirque|farce|pageant|scrooge|christmas carol|burlesque|cabaret|stage|revels|shakespeare|on ice)\b/i;
var MUSIC=/\b(music|musical|concerts?|band|bands|album|ep|songs?|singer|plays\b|bill|lineup|doom fest|release|rock|punk|metal|jazz|blues|folk|opera|symphony|orchestra|philharmonic|pops|chorale|chorus|choir|carols?|messiah|oratorio|tenors|tributes?|zydeco|rockabilly)\b/i;
var MSTRONG=/\b(concerts?|band|bands|album|singer|rock|punk|metal|jazz|blues|folk|tributes?|tenors|zydeco|rockabilly|symphony|orchestra|philharmonic|pops|chorale|chorus|choir|carols|messiah|oratorio|opera|live music|to play|plays (a|two|the)|ep release|gets loud)\b/i;
var ART=/\b(art|arts|artist|artists|museum|gallery|galleries|exhibition|exhibit|show opens|paintings?|sculpture|ceramics|photograph\w*|tattoo|book club|writing workshop|library|residency|market|makers)\b/i;
var FOOD=/\b(food|restaurant|restaurants|menu|brunch|breakfast|lunch|dinners?|pizza|pies|grinders|deli|bakery|bakes|cafe|café|coffee|raw bar|seafood|steak|pasta|cheese|wine|vineyard|pours|serves|eats|dining|dessert)\b/i;
var NIGHT=/\b(bar|bars|tavern|saloon|pub|lounge|nightclub|nightlife|booze|cocktails?|dive|new year'?s eve|party|sip)\b/i;
var HOLI=/\b(holiday|holidays|christmas|santa|lights|festival|festivals|frostival|ferris wheel|stargazing|train show|families|family|kids|winterfest)\b/i;
var CIVIC=/\b(electric|energy|discount|tax|taxes|ccri|campus|schools?|council|police|court|charged|arrest|permit|license|licensed|parking|trash|recycling|shellfish|coast guard|hiring|openings for|senior center|pharmacy|urgent care|gas average|home sales)\b/i;
function txt(s){return (s.title||'')+' '+(s.dek||'')}
/* Is this an entertainment story? */
function isEnt(s){if(!s||!s.title||!s.slug)return false;if(NOSLUG.test(s.slug))return false;var t=String(s.topic||'').toLowerCase();if(OUT.test(t))return false;
  if(t==='news'){if(!C.kw)return false;var x=txt(s);if(CIVIC.test(x))return false;return FILM.test(x)||STAGE.test(x)||MUSIC.test(x)||ART.test(x)||FOOD.test(x)||NIGHT.test(x)||HOLI.test(x)}
  return /^(music|stage|culture|food|family|ink|people|burlesque|film|art|arts|nightlife|scene|venues?|dining|drink)$/.test(t)}
/* Which dropdown it goes in */
function grp(s){var t=String(s.topic||'').toLowerCase(),x=txt(s),h=s.title||'';
  if(t==='music'){if(NIGHT.test(h)&&!MUSIC.test(h)&&!/\b(play|plays|band|concert|show|set|bill|tour|sings?|perform\w*)\b/i.test(h))return 'Nightlife';return 'Music'}
  if(t==='stage'||t==='burlesque')return 'Shows and Theater';
  if(t==='food'||t==='dining'||t==='drink')return 'Food and Drink';
  if(t==='nightlife')return 'Nightlife';
  if(t==='film')return 'Film';
  if(t==='family')return (STAGE.test(h)?'Shows and Theater':MSTRONG.test(h)?'Music':'Family and Holidays');
  if(t==='ink'||t==='art'||t==='arts')return 'Arts and Culture';
  if(FILM.test(h))return 'Film';
  if(MSTRONG.test(h))return 'Music';
  if(STAGE.test(h))return 'Shows and Theater';
  if(MUSIC.test(h)&&!ART.test(h))return 'Music';
  if(ART.test(h))return 'Arts and Culture';
  if(NIGHT.test(h))return 'Nightlife';
  if(FOOD.test(h))return 'Food and Drink';
  if(HOLI.test(h))return 'Family and Holidays';
  if(FILM.test(x))return 'Film';if(STAGE.test(x))return 'Shows and Theater';if(MUSIC.test(x))return 'Music';if(ART.test(x))return 'Arts and Culture';
  if(NIGHT.test(x))return 'Nightlife';if(FOOD.test(x))return 'Food and Drink';
  return 'Arts and Culture'}
window.ent27is=isEnt;window.ent27grp=grp;
function list(){var L=[];try{L=STORIES.slice()}catch(e){return []}var td=today(),seen={};
  return L.filter(function(s){if(!isEnt(s)||(s.until&&s.until<td)||seen[s.slug])return false;seen[s.slug]=1;return true})
    .sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''))})}
function row(s){return '<button type="button" class="ent27-r" data-story="'+E(s.slug)+'"><b>'+E(s.title)+'</b>'+(s.date?'<time datetime="'+E(s.date)+'">'+E(fd(s.date))+'</time>':'')+'</button>'}
var vE=function(){var L=list(),by={};L.forEach(function(s){var g=grp(s);(by[g]=by[g]||[]).push(s)});
  var html=GROUPS.filter(function(g){return by[g]&&by[g].length}).map(function(g){
    return '<details class="ent27-g" open><summary>'+E(g)+'</summary><div class="ent27-l">'+by[g].map(row).join('')+'</div></details>'}).join('');
  return '<div class="ent27" id="ent27"><h2 class="room">Entertainment News</h2>'+(html||'<p class="ent27-empty">No current entertainment stories.</p>')+'</div>'};
window.vEnt=vE;
function goEnt(){var n=document.getElementById('nav');if(n)n.classList.remove('open27');try{go('ent')}catch(e){}
  try{history.replaceState(history.state,'','?section=entertainment')}catch(e){}
  try{var t=document.title.split(' | ').pop();document.title='Entertainment News | '+t}catch(e){}}
window.ent27go=goEnt;
/* The Seattle menu groups Music and Entertainment. Other editions keep News first. */
var started=false;
function tab(){var n=document.getElementById('nav');if(!n)return false;var news=n.querySelector(C.afterMusic?'.nb27[data-k="music"]':'.nb27[data-k="news"]');if(!news)return false;var c=n.querySelector('.ent27t');
  if(!c){c=document.createElement('button');c.type='button';c.className=news.className.replace(/\s*\bent27t\b/,'')+' ent27t';c.classList.remove('more27');c.dataset.k='ent';c.textContent=C.tabLabel||'Entertainment News';if(C.afterMusic){c.style.setProperty('display','inline-flex','important');c.style.setProperty('text-decoration','none','important')}c.removeAttribute('aria-current');
    c.onclick=goEnt}
  var o=getComputedStyle(news).order;if(c.style.order!==o)c.style.order=o;
  if(news.nextElementSibling!==c)news.insertAdjacentElement('afterend',c);
  var v='';try{v=STATE.view}catch(e){}
  if(v==='ent'){if(!c.hasAttribute('aria-current'))c.setAttribute('aria-current','page');n.querySelectorAll('.nb27[aria-current]:not(.ent27t)').forEach(function(x){x.removeAttribute('aria-current')})}else if(c.hasAttribute('aria-current'))c.removeAttribute('aria-current');
  if(SEC&&!started){started=true;setTimeout(goEnt,0);setTimeout(function(){var w='';try{w=STATE.view}catch(e){}if(w==='front')goEnt()},900)}
  return true}
setInterval(tab,300);document.addEventListener('DOMContentLoaded',tab);
/* Front page: a small Entertainment News block after the News block */
function front(){var v='';try{v=STATE.view}catch(e){}if(v!=='front')return;var cs=document.getElementById('coverSlot')||document;
  var hs=[].slice.call(cs.querySelectorAll('.sea-h'));var h=hs.filter(function(x){var b=x.querySelector('b');return b&&/news/i.test(b.textContent)&&!x.classList.contains('ent27h')})[0];if(!h)return;
  var g=h.nextElementSibling;if(!g||!g.classList.contains('sea-g'))return;var nx=g.nextElementSibling;if(nx&&nx.classList.contains('ent27h'))return;
  var L=list().slice(0,C.front||6);if(!L.length)return;var col=(window.T27&&T27.sec&&T27.sec.music)||'#FF8A00';
  var d=document.createElement('div');d.innerHTML='<div class="sea-h ent27h"><b role="heading" aria-level="2">Entertainment News</b><button type="button" class="ent27-all">All entertainment news →</button></div>'+
    '<div class="sea-g ent27fg">'+L.map(function(s){return '<button type="button" data-story="'+E(s.slug)+'" style="--sc:'+col+'"><small>'+E(grp(s))+'</small><b>'+E(s.title)+'</b></button>'}).join('')+'</div>';
  var a=d.firstElementChild,b=d.lastElementChild;g.insertAdjacentElement('afterend',a);a.insertAdjacentElement('afterend',b)}
setInterval(front,400);
(function(){var o=new MutationObserver(function(){front()});var w=function(){var t=document.getElementById('coverSlot');if(t){o.observe(t,{childList:true,subtree:true});return true}return false};if(!w())document.addEventListener('DOMContentLoaded',w)})();
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.ent27-all');if(!a)return;e.preventDefault();e.stopPropagation();goEnt()},true);
/* Sites where News is not Crime Watch: entertainment stories leave the regular News list */
if(C.newsOut){var wrapS=function(){if(!window.T27S||window.T27S.__ent)return !!(window.T27S&&window.T27S.__ent);var o=window.T27S;var f=function(s){var t=document.querySelector('#nav .nb27[data-k="tech"][aria-current]');if(t)return o(s);return o(s)&&!isEnt(s)};f.__ent=1;window.T27S=f;return true};
  if(!wrapS()){var tw=0,iw=setInterval(function(){if(wrapS()||++tw>100)clearInterval(iw)},50)}
  setTimeout(function(){try{if(STATE.view==='front'||STATE.view==='stories')render()}catch(e){}},0)}
var S=':root:not(#_):not(#t1):not(#t2):not(#t3):not(#t4):not(#t5):not(#t6):not(#t7)';
var css=S+' #nav .ent27t{display:inline-flex!important;align-items:center}'+
 S+' #nav .pol27t{order:1}'+
 '.ent27 .room{margin-bottom:14px}'+
 '.ent27-g{margin:0 0 12px;border-top:1px solid rgba(127,127,127,.28)}'+
 '.ent27-g>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;padding:10px 0 8px;font:700 13px/1.2 var(--lb,system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase}'+
 '.ent27-g>summary::-webkit-details-marker{display:none}'+
 '.ent27-g>summary::before{content:"";width:0;height:0;border-left:5px solid currentColor;border-top:4px solid transparent;border-bottom:4px solid transparent;transition:transform .15s;flex:none}'+
 '.ent27-g[open]>summary::before{transform:rotate(90deg)}'+
 '.ent27-l{display:block}'+
 '.ent27-r{display:flex;align-items:baseline;justify-content:space-between;gap:14px;width:100%;text-align:left;background:none;border:0;border-top:1px solid rgba(127,127,127,.16);padding:9px 0;margin:0;color:inherit;cursor:pointer;font:inherit}'+
 '.ent27-r b{font:600 17px/1.3 var(--display,Georgia,serif);min-width:0;overflow-wrap:anywhere}'+
 '.ent27-r time{flex:none;font:400 12px/1.3 var(--lb,system-ui,sans-serif);opacity:.7;white-space:nowrap}'+
 '.ent27-r:hover b,.ent27-r:focus-visible b{text-decoration:underline;text-underline-offset:3px}'+
 '.ent27-empty{opacity:.75}'+
 '@media (max-width:640px){.ent27-r b{font-size:16px}}';
var st=document.createElement('style');st.id='ent27css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
})();

/* The magazine front page (owner, Dec 30, 2026: "post it and change the site").
   Lays /magazine/ over the front page only. Every other address and tab works as before, and if the magazine
   does not load the regular front page shows. To go back: remove the mag27.js line from index.html. */
(()=>{const q=window.ENTRY27||location.search,H=location.hash;let P;try{P=new URLSearchParams(q)}catch(_){return}
if(P.has('classic')||self!==top)return;
/* an address that asks for something else goes straight there */
const other=[...P.keys()].some(k=>!/^(utm_.*|fbclid|gclid|ref|source|v|nostats|stats)$/.test(k))||(H.length>1&&!/^#p\d+$/.test(H));
const R=document.documentElement;let f=null,ok=false,dead=false,left=other,t=0;
const st=document.createElement('style');st.textContent='#mag27{position:fixed;inset:0;width:100%;height:100%;height:100dvh;border:0;z-index:2147483000;background:#060606;display:none}html.mag27{overflow:hidden!important;background:#060606!important}html.mag27 body{opacity:1!important}html.mag27 #mag27{display:block}html.mag27 body>*:not(#mag27){display:none!important}';document.head.append(st);
const view=()=>{try{return STATE.view}catch(_){return'front'}};
const make=()=>{f=document.createElement('iframe');f.id='mag27';f.title='The Guitar Doug Report magazine';f.src='/magazine/?v=jan27i'+(/^#p\d+$/.test(H)?H:'');document.body.prepend(f);t=setTimeout(()=>{if(!ok){dead=true;sync()}},12000)};
const sync=()=>{const front=view()==='front';if(!front)left=false;const on=!dead&&front&&!left;if(on&&!f)make();if(R.classList.contains('mag27')!==on){R.classList.toggle('mag27',on);if(!on)setTimeout(()=>dispatchEvent(new Event("resize")),30);if(on&&ok)try{f.contentWindow.focus()}catch(_){}}};
window.MAG27={
page(p){
 if(!R.classList.contains('mag27')||view()!=='front'||!Number.isInteger(p)||p<1)return;
 const hash=p===1?'':'#p'+p;
 if(location.hash!==hash)history.replaceState(history.state,'',location.pathname+location.search+hash)
},
ready(){ok=true;clearTimeout(t);dead=false;sync();if(R.classList.contains('mag27'))try{f.contentWindow.focus()}catch(_){}},back:(()=>{try{return performance.getEntriesByType('navigation')[0].type==='back_forward'}catch(_){return false}})(),
stories:()=>new Promise(r=>{const a=Date.now(),g=()=>{let L=null;try{L=STORIES}catch(_){}if(L){
 // Issue navigation and full-text search outlive dated news cards.
 const news=new Set(L.map(s=>s.slug));
 r(L.concat((window.ALL_STORIES||[]).filter(s=>s.issue&&s.issuePage&&!news.has(s.slug))))
 }else if(Date.now()-a>8000)r([]);else setTimeout(g,40)};g()})};
sync();
addEventListener('hashchange',()=>{
 if(!f||!ok||!R.classList.contains('mag27')||!/^($|#p\d+$)/.test(location.hash))return;
 try{f.contentWindow.location.replace('/magazine/?v=jan27i'+(location.hash||'#p1'))}catch(_){}
});
/* arrow keys turn the pages even before the reader clicks in the magazine */
addEventListener('keydown',e=>{if(ok&&R.classList.contains('mag27')&&/^(Arrow(Left|Right)|Page(Up|Down)|Home|End)$/.test(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();try{f.contentDocument.body.dispatchEvent(new f.contentWindow.KeyboardEvent('keydown',{key:e.key,bubbles:true}));f.contentWindow.focus()}catch(_){}}});
/* Front Page, the name at the top and any other way back to the front open the magazine again */
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#nav .nb27[data-k="now"],.wm27')){left=false;setTimeout(sync,0)}},true);
const go=()=>{const v=document.getElementById('view');if(v)new MutationObserver(sync).observe(v,{childList:true});setInterval(sync,300);
/* a search started in the magazine carries on on the site's own search page */
const w=P.get('find27');if(w){let n=0;const s=setInterval(()=>{try{STATE.q=w.slice(0,80);window.go('search');clearInterval(s)}catch(_){if(++n>60)clearInterval(s)}},120)}};
document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go()})();

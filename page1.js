/* Page one is the Music page (owner, Dec 21, 2026): the 10-song player, Seattle Bands, the Seattle Desk, then gigs and calendar.
   News, business listings and tech companies live on their own pages. Everything runs in the reader's browser: no scheduled task. */
(()=>{'use strict';
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=document.documentElement,S={d:'week',dt:'',q:'',n:7};let events=null;
const view=()=>{try{return STATE.view}catch(_){return''}};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date());
const plus=(d,n)=>{const x=new Date(d+'T12:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const long=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const clock=t=>{const m=/(\d{1,2})(?::(\d\d))?\s*([ap])/i.exec(t||'');return m?(+m[1]%12+(m[3].toLowerCase()==='p'?12:0))*60+(+m[2]||0):2000};
const MUSIC=/^(live|jazz|rock|metal|indie|punk|rockabilly|country|hip-hop|blues|folk|pop|soul|burlesque)$/;
function load(){
 return events||(events=fetch('/data/cal.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>(d.events||[]).filter(e=>e.artists&&MUSIC.test(e.genre||'')&&e.reported_status!=='EventCancelled'&&!/\b(drag|queer\w*|lgbt\w*|pride|dj)\b/i.test(e.artists))
  .sort((a,b)=>a.date.localeCompare(b.date)||clock(a.time)-clock(b.time)||String(a.venue).localeCompare(b.venue))).catch(e=>{events=null;throw e}));
}
function range(){const t=today();if(S.dt)return[S.dt,S.dt];if(S.d==='tonight')return[t,t];if(S.d==='tomorrow')return[plus(t,1),plus(t,1)];
 if(S.d==='weekend'){const w=new Date(t+'T12:00Z').getUTCDay(),f=w===0?t:w===6?t:plus(t,5-w);return[f,w===0?t:plus(f,w===6?1:2)]}
 return[t,S.d==='week'?plus(t,6):'9999']}
function list(){
 const P=document.getElementById('page1');if(!P)return;const out=P.querySelector('.p1-list');
 load().then(all=>{
  if(!out.isConnected)return;const q=S.q.trim().toLowerCase(),t=today();let[a,b]=range();if(q&&!S.dt&&S.d==='week'){a=t;b='9999'}
  const L=all.filter(e=>e.date>=a&&e.date<=b&&(!q||[e.artists,e.venue,e.hood,e.genre].join(' ').toLowerCase().includes(q))),days=[...new Set(L.map(e=>e.date))];
  out.innerHTML=days.slice(0,S.n).map(d=>'<section><h3>'+E(long(d))+'</h3><ul>'+L.filter(e=>e.date===d).map(e=>'<li><span class="p1-t">'+E(e.time||'')+'</span><span><b>'+E(e.artists)+'</b><span class="p1-v">'+E([e.venue,e.hood,e.price,e.ages].filter(x=>x&&!/^(tba|tbd|varies|see site|paid|n\/a|not (announced|stated|specified|listed))$/i.test(x)).join(' · '))+'</span></span>'+(/^https?:\/\//.test(e.url||'')?'<a href="'+E(e.url)+'" target="_blank" rel="noopener">Event details</a>':'')+'</li>').join('')+'</ul></section>').join('')||'<p>No shows listed for that. Try All Upcoming.</p>';
  P.querySelector('[data-a=more]').hidden=days.length<=S.n;
 }).catch(()=>{out.innerHTML='<p>The show list did not load. Reload the page to try again.</p>'});
}
function build(){
 const P=document.createElement('div');P.id='page1';
 P.innerHTML='<div class="p1-player"></div><div id="bandsHost"></div><section class="p1-gigs" aria-labelledby="p1h"><h2 id="p1h">Gigs and Calendar</h2>'+
  '<div class="p1-bar" role="group" aria-label="Date">'+[['tonight','Tonight'],['tomorrow','Tomorrow'],['weekend','This Weekend'],['week','Next 7 Days'],['all','All Upcoming']].map(([k,t])=>'<button type="button" data-d="'+k+'" aria-pressed="'+(!S.dt&&S.d===k)+'">'+t+'</button>').join('')+'</div>'+
  '<div class="p1-bar p1-f"><label>Pick a date<input type="date" min="'+today()+'" value="'+E(S.dt)+'"></label><label>Search<input type="search" placeholder="Band, venue or neighborhood" value="'+E(S.q)+'" autocomplete="off"></label></div>'+
  '<div class="p1-list"><p>Loading shows…</p></div><button type="button" data-a="more" hidden>Show More Days</button> <button type="button" data-a="cal">Full Calendar</button></section>';
 const date=P.querySelector('input[type=date]'),q=P.querySelector('input[type=search]');let t=0;
 const press=()=>P.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',String(!S.dt&&x.dataset.d===S.d)));
 date.addEventListener('change',()=>{S.dt=date.value;S.n=7;press();list()});
 q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{S.q=q.value;S.n=7;list()},120)});
 P.querySelector('.p1-gigs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.d){S.d=b.dataset.d;S.dt='';date.value='';S.n=7;press();list()}
  else if(b.dataset.a==='more'){S.n+=14;list()}
  else if(b.dataset.a==='cal'){const c=[...document.querySelectorAll('#nav .nb27')].find(x=>x.dataset.k==='calendar');if(c)c.click();else go('cal')}});
 return P;
}
function sync(){
 const on=view()==='front';let P=document.getElementById('page1');
 if(on){R.setAttribute('data-p1','');const v=document.getElementById('view');if(!v)return;
  if(!P){P=build();v.parentNode.insertBefore(P,v);if(window.BANDS27)BANDS27.mount();list()}
  else if(P.parentNode!==v.parentNode||P.nextElementSibling!==v){/* keep it first in the column */if(P.parentNode!==v.parentNode)v.parentNode.insertBefore(P,v)}
  const host=P.querySelector('.p1-player');if(window.PLAYER27&&!host.firstChild)PLAYER27.place(host);
 }else if(R.hasAttribute('data-p1')){R.removeAttribute('data-p1');if(window.PLAYER27)PLAYER27.place(null);if(P)P.remove()}
}
/* the player is moved out before the router redraws, and everything follows the page on screen */
const v=document.getElementById('view');if(v)new MutationObserver(sync).observe(v,{childList:true});
setInterval(sync,300);sync();addEventListener('load',sync);
})();

/* What's On: Today/Tonight · Tomorrow · This Week · Weekend, at the top of the front page */
(function(){
const RD=()=>{const s=document.getElementById('coverSlot');document.documentElement.classList.toggle('rd',!(s&&s.offsetParent!==null&&s.childElementCount>0))};setInterval(RD,400);document.addEventListener('click',()=>setTimeout(RD,60),true);
const H=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SKIP=window.WO_SKIP||/^(sports|support)$/i;
const TZ=window.T27?.tz||(/seattle|guitardougreport/i.test(location.hostname)?'America/Los_Angeles':'America/New_York');
const ymd=d=>d.toLocaleDateString('en-CA',{timeZone:TZ});
const shiftDay=(day,offset)=>new Date(Date.parse(day+'T12:00:00Z')+offset*864e5).toISOString().slice(0,10);
function mins(t){const m=String(t||'').match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);if(!m)return 9999;let h=+m[1]%12;if(/pm/i.test(m[3]))h+=12;return h*60+(+m[2]||0)}
function nowMins(){const p=new Date().toLocaleTimeString('en-US',{timeZone:TZ,hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).split(':');return (+p[0])*60+(+p[1])}
let EV=null,tab=0;
function ranges(){const n=new Date(),td=ymd(n),tm=shiftDay(td,1);
 const dow=new Date(td+'T12:00:00').getDay();/* 0 Sun .. 6 Sat */
 const fri=shiftDay(td,dow===0?-2:5-dow);const sun=shiftDay(fri,2);
 const late=nowMins()>=17*60;
 return [
  {k:late?'Tonight':'Today',from:td,to:td},
  {k:'Tomorrow',from:tm,to:tm},
  {k:'This Week',from:td,to:shiftDay(td,6)},
  {k:'This Weekend',from:fri<td?td:fri,to:sun}]}
function endMins(t){const m=String(t||'').match(/[-–—]\s*(?:to\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i)||String(t||'').match(/\bto\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);if(!m)return null;let h=+m[1]%12;if(/pm/i.test(m[3]))h+=12;return h*60+(+m[2]||0)}
/* Today/Tonight: only what is still ahead or still going on. Unknown times stay, listed last. */
function stillOn(e,nm,late){const s=mins(e.time||e.hours);const en=endMins(e.time)??endMins(e.hours);
 if(en!==null){if(s===9999||en>s)return en>nm;if(en<s)return true}
 if(s===9999)return true;if(late&&s<16*60)return false;return s>=nm-60}
function list(r){const td=ymd(new Date()),nm=nowMins(),late=nm>=17*60;
 return EV.filter(e=>e.date>=r.from&&e.date<=r.to&&(r.from!==td||r.to!==td||stillOn(e,nm,late)))
  .sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:mins(a.time)-mins(b.time))}
function dayLbl(ds){const d=new Date(ds+'T12:00:00');return d.toLocaleDateString('en-US',{weekday:'short'}).toUpperCase()+' '+d.getDate()}
const PLACE=(()=>{const t=(location.hostname+' '+document.title).toLowerCase();return /seattle|guitar doug/.test(t)?'Seattle':/jamestown/.test(t)?'Jamestown':/hurricane|rhode/.test(t)?'Rhode Island':/boston|rambler/.test(t)?'Boston':/scream|new york|nyc/.test(t)?'New York City':'the Area'})();
const OTH=window.WO_OTHER||'Other Activities';const CATS=window.WO_CATS||[['Live Music',/^(live|rock|indie|jazz|pop|electronic|folk|r&b|latin|metal|hip-hop|punk|experimental|world|goth|country)$/i],['Classical Music & Opera',/^classical$/i],['Theater & Dance',/^(theater|dance)$/i],['Comedy',/^comedy$/i],['Film Screenings',/^film$/i],['Lectures, Talks & Book Events',/^talks$/i],['Art Exhibits & Museums',/^arts$/i],['Children & Family Activities',/^family$/i],['Fitness, Outdoors & Social Groups',/^recreation$/i],['Volunteer Opportunities',/^volunteer$/i],['Community Events',/^community$/i],['Church Services & Worship',/^worship$/i]];
function cat(g){for(const c of CATS)if(c[1].test(g||''))return c[0];return OTH}
function row(e,multi){const name=String(e.artists||'').split(/\s+[|@]\s+/)[0];const u=/^https?:/.test(e.url||'')?e.url:'';
 return '<a class="wo-r"'+(u?' href="'+H(u)+'" target="_blank" rel="noopener"':' href="#cal"')+'><span class="wo-t">'+(multi?H(dayLbl(e.date))+' · ':'')+H(String(e.time||'TBA').replace(/:00/g,''))+'</span><span class="wo-n"><b>'+H(name)+'</b> <small>'+H(e.venue||'')+'</small></span></a>'}
let OPEN={},FLAT=false;
function render(box){const R=ranges(),r=R[tab],L=list(r),multi=r.from!==r.to;
 const g={};L.forEach(e=>{const c=cat(e.genre);(g[c]=g[c]||[]).push(e)});
 const order=CATS.map(c=>c[0]).concat(OTH).filter(k=>g[k]);
 const secs=FLAT?('<div class="wo-flat">'+(()=>{let h='',lastD='',lastH=-2;return L.map(e=>{let pre='';if(multi&&e.date!==lastD){lastD=e.date;lastH=-2;pre+='<div class="wo-hr wo-day">'+H(new Date(e.date+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}))+'</div>'}const m=mins(e.time),hr=m>=9999?-1:Math.floor(m/60);if(hr!==lastH){lastH=hr;pre+='<div class="wo-hr">'+(hr<0?'Time not listed':((hr%12)||12)+(hr<12?' AM':' PM'))+'</div>'}return pre+row(e,multi)}).join('')})()+'</div>'):order.map((k,i)=>'<details class="wo-d'+((g[k]||[]).length?'':' wo-z')+'" data-k="'+H(k)+'"'+(OPEN[k]?' open':'')+'><summary>'+H(k)+'</summary>'+((g[k]||[]).map(e=>row(e,multi)).join('')||'<p class="wo-e">Nothing listed for this time.</p>')+'</details>').join('');
 box.innerHTML='<div class="wo-h"><span class="wo-k">'+'All Activities in '+H(PLACE)+'</span><label class="wo-lb">When<select class="wo-s" aria-label="When">'+R.map((x,i)=>'<option value="'+i+'"'+(i===tab?' selected':'')+'>'+H(x.k)+'</option>').join('')+'</select></label><label class="wo-lb">Show<select class="wo-s wo-v" aria-label="Show"><option value="cat"'+(FLAT?'':' selected')+'>By category</option><option value="all"'+(FLAT?' selected':'')+'>All by date and time</option></select></label></div>'+
  '<div class="wo-l">'+(secs||'<p class="wo-e">Nothing listed yet. See the full calendar for what’s coming up.</p>')+'</div>'+
  '<div class="wo-f"><a href="#cal" class="wo-all">Full event calendar →</a></div>'}
function mount(){const slot=document.getElementById('coverSlot');if(!slot)return;let box=document.getElementById('whatsOn');
 const front=slot.offsetParent!==null&&slot.childElementCount>0;
 if(!front){if(box)box.style.display='none';return}
 if(!box){box=document.createElement('section');box.id='whatsOn';box.setAttribute('aria-label','All activities');slot.parentNode.insertBefore(box,slot);
  box.addEventListener('change',e=>{if(e.target.classList.contains('wo-v')){FLAT=e.target.value==='all';render(box)}else if(e.target.classList.contains('wo-s')){tab=+e.target.value;render(box)}});box.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('wo-d'))OPEN[d.dataset.k]=d.open},true);
  box.addEventListener('click',e=>{if(e.target.closest('.wo-c')){FLAT=!FLAT;render(box);return}
   const a=e.target.closest('a[href="#cal"]');if(a){e.preventDefault();try{go('cal')}catch(_){location.hash='cal'}}});render(box)}
 box.style.display=''}
function expandMeetings(M){const DN=['sun','mon','tue','wed','thu','fri','sat'],out=[],n=new Date();for(let i=0;i<8;i++){const ds=shiftDay(ymd(n),i),d=new Date(ds+'T12:00:00'),wd=DN[d.getDay()],nth=Math.floor((d.getDate()-1)/7)+1,last=new Date(d.getTime()+7*864e5).getMonth()!==d.getMonth();
 for(const m of M){if(m.d!==wd)continue;const w=m.w;if(!(w==='every'||(w==='last'&&last)||(/^\d/.test(w)&&+w[0]===nth)))continue;out.push({date:ds,time:m.t,artists:m.n,venue:(m.v||'')+(m.h?(m.v?' · ':'')+m.h:''),genre:'support',url:m.u})}}return out}
fetch('data/cal.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{EV=(d.events||[]).filter(e=>e&&e.date&&!SKIP.test(e.genre||''));

 /* default to Weekend on Fri-Sun evenings when today is empty */
 mount();setInterval(mount,1500);setInterval(()=>{const b=document.getElementById('whatsOn');if(b&&b.style.display!=='none')render(b)},300000)}).catch(()=>{});
})();

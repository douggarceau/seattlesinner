/* Crime Map (owner, Dec 21, 2026): a dropdown row at the top of Crime Watch that maps the City of
   Seattle's own public records by location. Nothing loads until a reader opens it. The reader's browser
   asks the city directly, so there is no scheduled job behind it.
   Sources on data.seattle.gov:
     tazs-3rd5  SPD Crime Data    block-level location, released daily after police approve the report
     33kz-ixgy  SPD Call Data     police beat only (the city withholds the address), released days later
     kzjm-xkqj  Fire 911 Calls    live, within minutes: scenes of violence for the dates picked, fires and crashes
                                  for the past 24 hours
   Locations (owner, Dec 21, 2026: the map's own victim filters are lifted for now): every report shows the
   location the city releases. Where police withhold the block, the map has none to show. The fire feed gives
   house numbers, so those are cut to the hundred block, the same level police use. Suicide, crisis, overdose,
   medical, missing-person and animal calls are not crimes and are left out.
   No red. White = crimes against people, steel blue = property, cream diamond = live fire and medic. */
(function(){
'use strict';
const API='https://data.seattle.gov/resource/',GIS='https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/';
const GQ='/FeatureServer/0/query?where=1%3D1&outSR=4326&geometryPrecision=5&maxAllowableOffset=0.0002&f=geojson&outFields=';
const LIB='/lib/maplibre/maplibre-gl',DAY=864e5;
const T={homicide:['Homicide','people',1],shooting:['Shooting or shots fired','people',2],kidnap:['Kidnapping or trafficking','people',3],sexual:['Sexual assault','people',3],child:['Crime against a child','people',3],robbery:['Robbery','people',4],assault:['Assault or threat','people',5],dv:['Domestic violence','people',5],weapon:['Weapons','people',6],
 arson:['Arson or explosive','property',7],burglary:['Burglary','property',8],cartheft:['Stolen car','property',9],carprowl:['Theft from a car','property',10],theft:['Theft or shoplifting','property',11],damage:['Property damage','property',12],
 drugs:['Drugs','other',13],dui:['Driving under the influence','other',13],trespass:['Trespass or prowler','other',14],fraud:['Fraud','other',15],fight:['Fight or disturbance','other',16],
 violence:['Scene of violence','fire',1],fire:['Fire','fire',2],crash:['Crash','fire',3]};
const SRC={crime:'Police report',call:'Police call',fire:'Fire and medic call'};
const HN={'DOWNTOWN COMMERCIAL':'Downtown','UNIVERSITY':'University District','SLU/CASCADE':'South Lake Union','CENTRAL AREA/SQUIRE PARK':'Central District','CHINATOWN/INTERNATIONAL DISTRICT':'Chinatown-International District','LAKECITY':'Lake City','SANDPOINT':'Sand Point','BITTERLAKE':'Bitter Lake','EASTLAKE - EAST':'Eastlake (east)','EASTLAKE - WEST':'Eastlake (west)','ROXHILL/WESTWOOD/ARBOR HEIGHTS':'Roxhill, Westwood and Arbor Heights','JUDKINS PARK/NORTH BEACON HILL':'Judkins Park','MONTLAKE/PORTAGE BAY':'Montlake and Portage Bay','MADRONA/LESCHI':'Madrona and Leschi','ROOSEVELT/RAVENNA':'Roosevelt and Ravenna','BRIGHTON/DUNLAP':'Brighton and Dunlap','LAKEWOOD/SEWARD PARK':'Lakewood and Seward Park','CLAREMONT/RAINIER VISTA':'Claremont and Rainier Vista','FAUNTLEROY SW':'Fauntleroy','COMMERCIAL DUWAMISH':'Duwamish industrial area','COMMERCIAL HARBOR ISLAND':'Harbor Island','SODO':'Sodo','BALLARD SOUTH':'Ballard (south)','BALLARD NORTH':'Ballard (north)'};
/* Neighborhoods inside each police beat, most reports first (SPD Crime Data, Dec 2025 to Dec 2026). */
const BH={B1:['BALLARD SOUTH'],B2:['FREMONT','BALLARD SOUTH','PHINNEY RIDGE'],B3:['WALLINGFORD','FREMONT'],C1:['CAPITOL HILL','MILLER PARK','EASTLAKE - EAST'],C2:['MILLER PARK','MONTLAKE/PORTAGE BAY','CENTRAL AREA/SQUIRE PARK'],C3:['CENTRAL AREA/SQUIRE PARK','MADRONA/LESCHI','MADISON PARK'],D1:['BELLTOWN','SLU/CASCADE'],D2:['SLU/CASCADE','QUEEN ANNE'],D3:['SLU/CASCADE','EASTLAKE - WEST'],E1:['CAPITOL HILL'],E2:['CAPITOL HILL','FIRST HILL'],E3:['FIRST HILL','CAPITOL HILL'],F1:['HIGH POINT','NORTH DELRIDGE','HIGHLAND PARK'],F2:['ROXHILL/WESTWOOD/ARBOR HEIGHTS','SOUTH DELRIDGE','HIGHLAND PARK'],F3:['HIGHLAND PARK','SOUTH PARK'],G1:['FIRST HILL'],G2:['CENTRAL AREA/SQUIRE PARK','JUDKINS PARK/NORTH BEACON HILL','MADRONA/LESCHI'],G3:['JUDKINS PARK/NORTH BEACON HILL','MADRONA/LESCHI'],J1:['GREENWOOD','BALLARD NORTH'],J2:['BALLARD NORTH','GREENWOOD','PHINNEY RIDGE'],J3:['ROOSEVELT/RAVENNA','GREENWOOD','PHINNEY RIDGE'],K1:['DOWNTOWN COMMERCIAL'],K2:['PIONEER SQUARE','DOWNTOWN COMMERCIAL','CHINATOWN/INTERNATIONAL DISTRICT'],K3:['CHINATOWN/INTERNATIONAL DISTRICT','PIONEER SQUARE'],L1:['LAKECITY','NORTHGATE'],L2:['NORTHGATE'],L3:['LAKECITY','SANDPOINT'],M1:['DOWNTOWN COMMERCIAL','BELLTOWN'],M2:['DOWNTOWN COMMERCIAL','SLU/CASCADE'],M3:['DOWNTOWN COMMERCIAL'],N1:['BITTERLAKE','GREENWOOD'],N2:['BITTERLAKE','NORTHGATE'],N3:['NORTHGATE','GREENWOOD'],O1:['SODO'],O2:['SODO','GEORGETOWN'],O3:['GEORGETOWN','MID BEACON HILL'],Q1:['MAGNOLIA'],Q2:['QUEEN ANNE'],Q3:['QUEEN ANNE','SLU/CASCADE'],R1:['NORTH BEACON HILL','MID BEACON HILL'],R2:['MOUNT BAKER','CLAREMONT/RAINIER VISTA','NORTH BEACON HILL'],R3:['COLUMBIA CITY','LAKEWOOD/SEWARD PARK','HILLMAN CITY'],S1:['NEW HOLLY','SOUTH BEACON HILL','MID BEACON HILL'],S2:['BRIGHTON/DUNLAP','RAINIER BEACH'],S3:['RAINIER BEACH','RAINIER VIEW'],U1:['UNIVERSITY','ROOSEVELT/RAVENNA'],U2:['UNIVERSITY'],U3:['SANDPOINT','ROOSEVELT/RAVENNA'],W1:['NORTH ADMIRAL','ALKI','NORTH DELRIDGE'],W2:['ALASKA JUNCTION','MORGAN'],W3:['MORGAN','FAUNTLEROY SW','ROXHILL/WESTWOOD/ARBOR HEIGHTS']};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* City times carry no zone and are Pacific. They are kept as plain wall-clock numbers. */
const P=s=>Date.parse(String(s||'').slice(0,19)+'Z');
const now=()=>P(new Date().toLocaleString('sv-SE',{timeZone:'America/Los_Angeles'}).replace(' ','T'));
const iso=t=>new Date(t).toISOString().slice(0,19);
const when=t=>isNaN(t)?'':new Date(t).toLocaleString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const cap=s=>String(s||'').toLowerCase().replace(/(^|[\s/(\-&])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Nw|Ne|Sw|Se)\b/g,m=>m.toUpperCase());
const hood=h=>HN[h]||cap(h);
const beatName=b=>(BH[b]||[]).slice(0,2).map(hood).join(' and ')||'Seattle';
const block=a=>cap(String(a||'').replace(/^(\d*)XX\s+BLOCK\s+OF\s+/i,(m,n)=>(n?n+'00':'First')+' block of ')).replace(/^(\S+) Block Of /,'$1 block of ').replace(/\s*\/\s*/,' and ');
const fireBlock=a=>{const s=String(a||'').trim(),m=/^(\d+)\s+(.+)$/.exec(s);if(!m||/\//.test(s))return cap(s).replace(/\s*\/\s*/g,' and ');const n=Math.floor(+m[1]/100)*100;return (n?n:'First')+' block of '+cap(m[2])};

function crimeKind(r){const d=r.d||'',s=r.sub||'';
 if(/^Shooting|^Shots/i.test(r.sh||''))return /homicide|murder/i.test(d)?'homicide':'shooting';
 if(/not reportable|all other offenses|animal|pornograph|prostitut|family offenses|liquor|curfew/i.test(d))return'';
 if(/homicide|murder|manslaughter/i.test(d))return'homicide';if(/kidnap|trafficking/i.test(d))return'kidnap';
 if(/rape|fondling|sodomy|incest|sexual/i.test(d)||/^RAPE|SEX OFF/i.test(s))return'sexual';if(/robbery/i.test(d))return'robbery';
 if(/no contact/i.test(d))return'dv';if(/assault|intimidation/i.test(d))return'assault';if(/weapon/i.test(d))return'weapon';if(/arson/i.test(d))return'arson';
 if(/burglary/i.test(d))return'burglary';if(/^motor vehicle theft/i.test(d))return'cartheft';if(/theft (from|of) motor vehicle/i.test(d))return'carprowl';
 if(/fraud|identity|swindle|impersonation|counterfeit|extortion|embezzle|hacking/i.test(d))return'fraud';
 if(/theft|larceny|shoplift|pocket|purse|stolen property/i.test(d))return'theft';if(/vandalism/i.test(d))return'damage';
 if(/drug/i.test(d))return'drugs';if(/driving under/i.test(d))return'dui';if(/trespass/i.test(d))return'trespass';if(/disorderly/i.test(d))return'fight';return''}
const CALLQ=['ASSAULT','ASLT','THREAT','SHOTS','SHOOTING','ROBB','CARJACK','KIDNAP','RAPE','SEX OFFENSES','LEWD','DV','DOMESTIC','WEAPON','WEAPN','ARSON','BOMB','BURG','THEFT','SHOPLIFT','AUTO RECOVERY','PROPERTY DEST','PROPERTY - DAMAGE','NARCOTIC','TRESPASS','PROWLER','FIGHT','DISTURBANCE','D.U.I','DUI','CHILD','EXPLOITATION OF MINORS'];
function callKind(t){t=String(t||'').replace(/\(NO SHOOTINGS?\)/g,'').replace(/\(EXCEPT[^)]*\)/g,'');
 if(/CHILD\b.*(ABUS|ABAND|NEGLECT|ENDANGER|MOLEST)|EXPLOITATION OF MINORS/.test(t))return'child';
 if(/CRISIS|SUICID|CHILD|JUVENILE|MINORS|CSEC|ANIMAL|CASUALTY|DOA|OVERDOSE|WELFARE|MISSING|RUNAWAY|CCR ONLY|REGISTER|BIAS|ALARM|NOISE|FIREWORKS|COURT ORDER SVC|SERVICE OF|STANDBY|ASSIST/.test(t))return'';
 if(/SHOTS|SHOOTING|FIREARM INVOLVED/.test(t))return'shooting';if(/KIDNAP|TRAFFICKING/.test(t))return'kidnap';if(/RAPE|SEX OFFENSES|LEWD|MOLEST/.test(t))return'sexual';
 if(/\bDV\b|DOMESTIC/.test(t))return'dv';if(/ROBB|CARJACK/.test(t))return'robbery';if(/ARSON|BOMB/.test(t)&&!/RECKLESS BURNING/.test(t))return'arson';
 if(/ASSAULT|ASLT|THREAT/.test(t))return'assault';if(/WEAPON|WEAPN/.test(t))return'weapon';if(/BURG/.test(t))return'burglary';
 if(/AUTO THEFT|AUTO RECOVERY|AUTOMOBILES - RECOVERY/.test(t))return'cartheft';if(/CAR PROWL|AUTO ACC|PLATE/.test(t))return'carprowl';
 if(/THEFT|SHOPLIFT/.test(t))return'theft';if(/PROPERTY DEST|PROPERTY - DAMAGE/.test(t))return'damage';if(/NARCOTIC/.test(t))return'drugs';
 if(/TRESPASS|PROWLER/.test(t))return'trespass';if(/D\.U\.I|DUI/.test(t))return'dui';if(/FIGHT|^DISTURBANCE( - OTHER)?$/.test(t))return'fight';return''}
function fireKind(t){t=String(t||'');if(/violence/i.test(t))return'violence';if(/alarm|illegal|food|watch|response/i.test(t))return'';if(/^MVI/i.test(t))return'crash';if(/\bfire\b/i.test(t))return'fire';return''}

const S={show:'all',kind:'',hood:'',days:7,q:'',more:12,play:0,at:null};
const D={crime:[],call:[],fire:[],stamp:{},err:{},hoods:null,beats:null};
let root=null,map=null,ready=false,pop=null,timer=0,raf=0,loadId=0,me=null,still=false;
try{still=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(_){}
const $=s=>root.querySelector(s);
const get=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const soda=(id,o)=>get(API+id+'.json?'+Object.keys(o).map(k=>encodeURIComponent('$'+k)+'='+encodeURIComponent(o[k])).join('&'));

async function loadCrime(days){const a=iso(now()-days*DAY);
 const rows=await soda('tazs-3rd5',{select:'report_number as n,offense_date as o,report_date_time as r,nibrs_offense_code_description as d,offense_sub_category as sub,shooting_type_group as sh,block_address as b,latitude as y,longitude as x,beat,neighborhood as h',where:`offense_date>'${a}' AND offense_date<='${iso(now())}'`,order:'offense_date DESC',limit:20000});
 const by=new Map();
 for(const r of rows){const k=crimeKind(r);if(!k)continue;const p=by.get(r.n);if(p){if(T[k][2]<T[p.k][2]){p.also.push(p.k);p.k=k}else if(k!==p.k)p.also.push(k);continue}
  by.set(r.n,{id:'c'+r.n,src:'crime',k,also:[],t:P(r.o),b:r.b,x:+r.x,y:+r.y,beat:r.beat,h:/^(-|UNKNOWN)?$/.test(r.h||'')?'':r.h,note:/justifiable/i.test(r.d||'')?'Listed by police as justifiable':''})}
 return [...by.values()].map(r=>{const pin=r.y>47&&r.y<48;r.pin=pin;r.where=pin&&/BLOCK|\//i.test(r.b||'')?block(r.b):'';if(!pin){r.x=r.y=null}delete r.b;r.also=[...new Set(r.also)].filter(k=>k!==r.k);return r})}
async function loadCalls(days){const a=iso(now()-days*DAY);
 const rows=await soda('33kz-ixgy',{select:'cad_event_number as n,max(final_call_type) as d,max(dispatch_beat) as beat,max(cad_event_original_time_queued) as q,max(cad_event_clearance_description) as c',where:`cad_event_original_time_queued>'${a}' AND (${CALLQ.map(w=>`final_call_type like '%${w}%'`).join(' OR ')})`,group:'n',order:'q DESC',limit:30000});
 return rows.map(r=>({id:'p'+r.n,src:'call',k:/UNFOUNDED|DUPLICATE|CANCELLED/i.test(r.c||'')?'':callKind(r.d),also:[],t:P(r.q),beat:r.beat,h:'',pin:false,where:'',note:/ARREST MADE/i.test(r.c||'')?'Arrest made':/^REPORT WRITTEN|OTHER REPORT/i.test(r.c||'')?'Report written':''})).filter(r=>r.k&&BH[r.beat])}
async function loadFire(days){const a=iso(now()-days*DAY);
 const rows=await soda('kzjm-xkqj',{select:'incident_number as n,address as b,type as d,datetime as o,latitude as y,longitude as x',where:`datetime>'${a}' AND (type like '%Fire%' OR type like '%MVI%' OR type like '%iolence%')`,order:'datetime DESC',limit:10000});
 return rows.map(r=>{const cross=/\//.test(r.b||''),q=v=>cross?+v:Math.round(+v*1e3)/1e3,k=fireKind(r.d),on=+r.y>47&&+r.y<48;
  return {id:'f'+r.n,src:'fire',k,also:[],t:P(r.o),where:fireBlock(r.b),x:q(r.x),y:q(r.y),on,pin:on,h:'',beat:'',dt:k==='violence'?'':r.d}}).filter(r=>r.k==='violence'||r.k&&r.t>now()-DAY)}
const newest=L=>L.reduce((m,r)=>r.t>m?r.t:m,0);
async function load(which){const id=++loadId,days=S.days;
 const F={crime:loadCrime,call:loadCalls,fire:loadFire};
 await Promise.all((which||['fire','crime','call']).map(async k=>{try{const L=await F[k](days);if(S.days!==days)return;if(k==='fire')L.forEach(r=>{if(r.on)r.h=hoodAt(r.x,r.y)});
   if(k==='fire'&&D.fire.length&&!still){const old=new Set(D.fire.map(r=>r.id));L.forEach(r=>{if(!old.has(r.id))r.fresh=1})}
   D[k]=L;D.stamp[k]=newest(L);D.err[k]=0;if(k==='fire')D.checked=now()}catch(e){D.err[k]=1}
  if(S.days===days)paint()}));
 return id}

/* which reports pass the dropdowns and the search box */
const inHood=(r,h)=>r.src==='call'?(BH[r.beat]||[]).includes(h):r.h===h;
const place=r=>r.src==='call'?beatName(r.beat):(r.h?hood(r.h):(r.beat&&BH[r.beat]?beatName(r.beat):'Seattle'));
function text(r){return r._s||(r._s=[r.where,place(r),r.beat?'beat '+r.beat:'',T[r.k][0],r.also.map(k=>T[k][0]).join(' '),SRC[r.src],r.note||'',r.dt||'',r.id.slice(1)].join(' ').toLowerCase())}
function pick(skipKind){const w=S.q.toLowerCase().split(/\s+/).filter(Boolean),out=[];
 for(const k of ['fire','crime','call']){if(S.show!=='all'&&S.show!==k)continue;for(const r of D[k]){if(!skipKind&&S.kind&&r.k!==S.kind&&!r.also.includes(S.kind))continue;if(S.hood&&!inHood(r,S.hood))continue;if(w.length){const t=text(r);if(!w.every(x=>t.includes(x)))continue}out.push(r)}}
 return out.sort((a,b)=>b.t-a.t)}

function shell(){const d=document.createElement('details');d.className='cwx-hood';d.id='crmap';
 d.innerHTML=`<summary>Crime Map by Location</summary><div class="cm-in">
 <div class="cm-bar">
  <label>Show<select data-f="show"><option value="all">All records</option><option value="fire">Fire and medic calls, live</option><option value="crime">Police reports</option><option value="call">Police calls</option></select></label>
  <label>Neighborhood<select data-f="hood"><option value="">All of Seattle</option></select></label>
  <label>Type<select data-f="kind"><option value="">All types</option></select></label>
  <label>Dates<select data-f="days"><option value="7">Past 7 days</option><option value="14">Past 14 days</option><option value="30">Past 30 days</option></select></label>
  <label class="cm-q">Search<input type="search" data-f="q" placeholder="Street, neighborhood, beat or type" autocomplete="off"></label>
  <button type="button" class="cm-btn" data-a="me">Near Me</button>
 </div>
 <p class="cm-msg" role="status" hidden></p>
 <div class="cm-map" aria-label="Map of Seattle police reports, police calls and live fire and medic calls"><p class="cm-wait">Loading the map…</p></div>
 <div class="cm-play"><button type="button" class="cm-btn" data-a="play">Play</button><input type="range" min="0" max="1000" value="1000" aria-label="Date and time shown on the map"><output>All dates</output><button type="button" class="cm-btn" data-a="all" hidden>Show All</button></div>
 <div class="cm-key" aria-hidden="true"><span><i class="k1"></i>Crimes against people</span><span><i class="k2"></i>Property crime</span><span><i class="k3"></i>Other crime</span><span><i class="k4"></i>Fire and medic, live</span><span><i class="k5"></i>Police calls by beat, fewer to more</span></div>
 <div class="cm-stamp"></div>
 <div class="cm-list" aria-live="off"></div>
 <p class="cwx-src cm-src">Source: City of Seattle Open Data. <a href="https://data.seattle.gov/Public-Safety/SPD-Crime-Data-2008-Present/tazs-3rd5" target="_blank" rel="noopener">Police reports</a> · <a href="https://data.seattle.gov/Public-Safety/Call-Data/33kz-ixgy" target="_blank" rel="noopener">Police calls</a> · <a href="https://data.seattle.gov/d/kzjm-xkqj" target="_blank" rel="noopener">Fire and medic calls</a></p></div>`;
 d.addEventListener('toggle',()=>{if(d.open)open();else halt()});
 d.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.f;if(!f||f==='q')return;S[f]=f==='days'?+e.target.value:e.target.value;S.more=12;if(pop)pop.remove();
  if(f==='days'){reset();['crime','call','fire'].forEach(k=>D[k]=[]);D.stamp={};paint();load();return}
  paint();if(f==='hood')zoomHood()});
 let qt=0;d.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.f==='q'){clearTimeout(qt);qt=setTimeout(()=>{S.q=e.target.value.trim();S.more=12;paint();fitResults()},250)}
  if(e.target.type==='range'){S.play=0;label();seek(+e.target.value/1000)}});
 d.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-id]');if(!b)return;const a=b.dataset.a;
  if(b.dataset.id){e.preventDefault();go(b.dataset.id);return}
  if(a==='play'){S.play?stop():play()}else if(a==='all')reset();else if(a==='more'){S.more+=40;list()}else if(a==='me')near()});
 return d}

let shown=[];
function paint(){if(!root)return;shown=pick();
 const all=pick(true),ks=new Set();all.forEach(r=>{ks.add(r.k);r.also.forEach(k=>ks.add(k))});if(S.kind)ks.add(S.kind);
 const ord=Object.keys(T).filter(k=>ks.has(k)).sort((a,b)=>T[a][0].localeCompare(T[b][0]));
 $('[data-f=kind]').innerHTML='<option value="">All types</option>'+ord.map(k=>`<option value="${k}"${k===S.kind?' selected':''}>${E(T[k][0])}</option>`).join('');
 const hs=$('[data-f=hood]');if(hs.options.length<2){const H=[...new Set(D.hoods?D.hoods.features.map(f=>f.properties.neighborhood):Object.values(BH).flat())].sort((a,b)=>hood(a).localeCompare(hood(b)));hs.innerHTML='<option value="">All of Seattle</option>'+H.map(h=>`<option value="${E(h)}"${h===S.hood?' selected':''}>${E(hood(h))}</option>`).join('')}
 const st=D.stamp,L=[];
 const line=(k,n,v)=>L.push(`<span><b>${n}</b> ${D.err[k]?'The city feed did not answer. It will be tried again.':v}</span>`);
 line('fire','Fire and medic calls:',D.checked?`live, checked ${E(when(D.checked))}`:'loading');
 line('crime','Police reports:',st.crime?`newest released ${E(when(st.crime))}`:st.crime===0?'none released for these dates':'loading');
 line('call','Police calls:',st.call?`newest released ${E(when(st.call))}`:st.call===0?'none released for these dates':'loading');
 $('.cm-stamp').innerHTML=L.join('');
 list();draw()}
function list(){const L=shown.slice(0,S.more);
 $('.cm-list').innerHTML=L.map(r=>`<button type="button" class="crrow cm-row" data-id="${E(r.id)}"><span class="crtag">${E(T[r.k][0])}</span><span><b>${E(r.where||place(r))}</b><span class="m">${E([r.where?place(r):'',r.src==='call'?'Beat '+r.beat:(!r.where?'Block withheld':''),when(r.t),SRC[r.src],r.note].filter(Boolean).join(' · '))}</span></span></button>`).join('')+
  (shown.length>S.more?'<button type="button" class="cm-btn cm-more" data-a="more">Show More</button>':'')||
  `<p class="empty">${D.checked||D.stamp.crime!=null?'No records match.':'Loading…'}</p>`}
function msg(t){const m=$('.cm-msg');m.textContent=t||'';m.hidden=!t}

/* ---- map ---- */
const FC=f=>({type:'FeatureCollection',features:f});
function lib(){return window.maplibregl?Promise.resolve():new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href=LIB+'.css';document.head.appendChild(c);const s=document.createElement('script');s.src=LIB+'.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function style(tj){const F=['Noto Sans Regular'],B=['Noto Sans Bold'],z=(...a)=>['interpolate',['exponential',1.5],['zoom'],...a];
 const road=(id,cls,col,w,min)=>({id,type:'line',source:'base','source-layer':'transportation',minzoom:min||0,filter:['in',['get','class'],['literal',cls]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':col,'line-width':w}});
 const L=[{id:'bg',type:'background',paint:{'background-color':'#0E1D34'}}];
 if(tj)L.push(
  {id:'park',type:'fill',source:'base','source-layer':'park',paint:{'fill-color':'#132744'}},
  {id:'water',type:'fill',source:'base','source-layer':'water',paint:{'fill-color':'#060E1B'}},
  road('r4',['minor','service','track'],'#1D3354',z(12,.3,16,5),12),
  road('r3',['tertiary','secondary'],'#274368',z(10,.4,16,8)),
  road('r2',['primary','trunk'],'#33547F',z(9,.6,16,10)),
  road('r1',['motorway'],'#41658F',z(8,.8,16,12)),
  {id:'bld',type:'fill',source:'base','source-layer':'building',minzoom:15,paint:{'fill-color':'#182D4C','fill-opacity':.8}});
 L.push(
  {id:'bfill',type:'fill',source:'beats',paint:{'fill-color':['interpolate',['linear'],['coalesce',['feature-state','v'],0],0,'#1B3B66',.5,'#3F6EA8',1,'#9CC0EC'],'fill-opacity':['interpolate',['linear'],['zoom'],12,['interpolate',['linear'],['coalesce',['feature-state','v'],0],0,0,.02,.12,1,.5],15,['interpolate',['linear'],['coalesce',['feature-state','v'],0],0,0,.02,.05,1,.22]]}},
  {id:'bline',type:'line',source:'beats',paint:{'line-color':'#6E93C2','line-opacity':.35,'line-width':1}},
  {id:'hglow',type:'line',source:'hoods',filter:['==',['get','neighborhood'],''],paint:{'line-color':'#fff','line-width':9,'line-blur':8,'line-opacity':.55}},
  {id:'hline',type:'line',source:'hoods',filter:['==',['get','neighborhood'],''],paint:{'line-color':'#fff','line-width':1.5}});
 if(tj)L.push(
  {id:'rname',type:'symbol',source:'base','source-layer':'transportation_name',minzoom:13,layout:{'text-field':['get','name'],'text-font':F,'text-size':z(13,10,17,14),'symbol-placement':'line'},paint:{'text-color':'#B9C9DE','text-halo-color':'#0A1628','text-halo-width':1.4}});
 if(tj)L.push({id:'pname',type:'symbol',source:'names',maxzoom:15.5,layout:{'text-field':['get','name'],'text-font':B,'text-size':z(10,10,14,15),'text-max-width':7,'text-padding':3,'symbol-sort-key':['get','o']},paint:{'text-color':'#F3E9D2','text-opacity':.9,'text-halo-color':'#0A1628','text-halo-width':1.6}});
 const R=(a,b,c)=>['match',['get','g'],'people',a,'property',b,c];
 L.push(
  {id:'halo',type:'circle',source:'pts',filter:['==',['get','g'],'people'],paint:{'circle-color':'#fff','circle-blur':1,'circle-opacity':.38,'circle-radius':['interpolate',['linear'],['zoom'],10,['case',['<=',['get','sev'],2],15,8],15,['case',['<=',['get','sev'],2],38,22]]}},
  {id:'dot',type:'circle',source:'pts',layout:{'circle-sort-key':['-',20,['get','sev']]},paint:{'circle-color':R('#FFFFFF','#0E1D34','#8296B0'),'circle-stroke-color':R('#0A1628','#8FB8EA','#0A1628'),'circle-stroke-width':R(.6,1.6,.5),'circle-opacity':.95,'circle-stroke-opacity':.95,'circle-radius':['interpolate',['linear'],['zoom'],10,['case',['<=',['get','sev'],2],4.5,R(2.8,2,2)],15,['case',['<=',['get','sev'],2],10,R(7,5.5,4.5)]]}},
  {id:'fpulse',type:'circle',source:'fire',filter:['>=',['get','t'],0],paint:{'circle-color':'rgba(0,0,0,0)','circle-stroke-color':'#F3E9D2','circle-stroke-width':1.5,'circle-radius':10,'circle-stroke-opacity':0}},
  {id:'fdot',type:'symbol',source:'fire',layout:{'icon-image':'dia','icon-size':['interpolate',['linear'],['zoom'],10,.5,15,1],'icon-allow-overlap':true,'icon-ignore-placement':true}},
  {id:'sel',type:'circle',source:'sel',paint:{'circle-color':'rgba(0,0,0,0)','circle-stroke-color':'#fff','circle-stroke-width':2,'circle-radius':16}},
  {id:'me',type:'circle',source:'me',paint:{'circle-color':'#fff','circle-stroke-color':'#3F7BD0','circle-stroke-width':4,'circle-radius':6}});
 const e={type:'geojson',data:FC([])},src={beats:{type:'geojson',data:D.beats||FC([]),promoteId:'beat'},hoods:{type:'geojson',data:D.hoods||FC([])},pts:e,fire:e,sel:e,me:e,names:{type:'geojson',data:names()}};
 if(tj)src.base={type:'vector',tiles:tj.tiles,maxzoom:tj.maxzoom||14,attribution:'<a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>'};
 return {version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:src,layers:L}}
/* neighborhood names sit in the middle of each area, largest areas first */
function names(){return FC(!D.hoods?[]:D.hoods.features.filter(f=>f.geometry).map(f=>{const b=box(f.geometry.coordinates),n=f.properties.neighborhood;return pt([(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2],{name:hood(n),o:-(b[1][0]-b[0][0])*(b[1][1]-b[0][1])})}))}
function diamond(){const c=document.createElement('canvas');c.width=c.height=44;const g=c.getContext('2d');g.translate(22,22);g.rotate(Math.PI/4);g.shadowColor='#F3E9D2';g.shadowBlur=8;g.fillStyle='#F3E9D2';g.fillRect(-9,-9,18,18);g.shadowBlur=0;g.fillStyle='#0E1D34';g.fillRect(-4,-4,8,8);return g.getImageData(0,0,44,44)}
const CITY=[[-122.437,47.495],[-122.236,47.736]];
async function build(){
 const [b,h,tj]=await Promise.all([get(GIS+'Current_Beats'+GQ+'beat').catch(()=>null),get(GIS+'MCPPs_WebMerc'+GQ+'neighborhood').catch(()=>null),get('https://tiles.openfreemap.org/planet').catch(()=>null),lib()]);
 if(b&&b.features)D.beats=FC(b.features.filter(f=>BH[f.properties.beat]));
 if(h&&h.features){D.hoods=h;D.fire.forEach(r=>{if(r.on){r.h=hoodAt(r.x,r.y);r._s=''}});$('[data-f=hood]').innerHTML='';paint()}
 const el=$('.cm-map');el.innerHTML='';
 map=new maplibregl.Map({container:el,style:style(tj),bounds:CITY,fitBoundsOptions:{padding:14},maxBounds:[[-122.75,47.35],[-121.95,47.88]],minZoom:9,maxZoom:17.5,cooperativeGestures:true,dragRotate:false,pitchWithRotate:false,attributionControl:{compact:false}});
 map.touchZoomRotate.disableRotation();map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');map.addControl(new maplibregl.FullscreenControl(),'top-right');
 map.on('load',()=>{map.addImage('dia',diamond(),{pixelRatio:2});ready=true;draw();if(S.hood)zoomHood();pulse()});
 map.on('click',e=>{const q=[[e.point.x-7,e.point.y-7],[e.point.x+7,e.point.y+7]];const f=map.queryRenderedFeatures(q,{layers:['fdot','dot']});
  if(f.length){const ids=[...new Set(f.map(x=>x.properties.id))];const R=ids.map(find).filter(Boolean).sort((a,b)=>b.t-a.t);if(R.length)card(R,[R[0].x,R[0].y]);return}
  if(S.show==='all'||S.show==='call'){const b=map.queryRenderedFeatures(e.point,{layers:['bfill']})[0];if(b){const n=b.properties.beat,R=shown.filter(r=>r.src==='call'&&r.beat===n);if(R.length)card(R,[e.lngLat.lng,e.lngLat.lat],'Beat '+n+', '+beatName(n))}}});
 ['dot','fdot'].forEach(l=>{map.on('mouseenter',l,()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave',l,()=>map.getCanvas().style.cursor='')})}
const find=id=>{for(const k in SRC){const r=D[k].find(x=>x.id===id);if(r)return r}return null};
function card(R,at,head){if(!map)return;if(pop)pop.remove();
 const one=r=>`<div class="cm-c"><b>${E(T[r.k][0])}</b>${r.where&&!head?`<span>${E(r.where)}</span>`:''}${head?'':`<span>${E(place(r))}</span>`}<span>${E(when(r.t))}</span><small>${E([SRC[r.src],r.dt||'',r.note,r.also.length?'Also reported: '+r.also.map(k=>T[k][0].toLowerCase()).join(', '):''].filter(Boolean).join(' · '))}</small></div>`;
 pop=new maplibregl.Popup({maxWidth:'270px',className:'cm-pop',offset:10,focusAfterOpen:false}).setLngLat(at).setHTML((head?`<div class="cm-ch">${E(head)}</div>`:'')+R.slice(0,25).map(one).join('')).addTo(map);
 map.getSource('sel').setData(FC(head?[]:[pt(at)]));pop.on('close',()=>{if(map&&map.getSource('sel'))map.getSource('sel').setData(FC([]))})}
const pt=(c,p)=>({type:'Feature',geometry:{type:'Point',coordinates:c},properties:p||{}});
function counts(a,b){const n={};let m=0;for(const r of shown){if(r.src!=='call'||r.t<a||r.t>b)continue;n[r.beat]=(n[r.beat]||0)+1;if(n[r.beat]>m)m=n[r.beat]}return [n,m]}
function shade(a,b,max){if(!D.beats)return;const [n]=counts(a,b),M=max||cityMax()||1;D.beats.features.forEach(f=>{const k=f.properties.beat;map.setFeatureState({source:'beats',id:k},{v:Math.min(1,Math.sqrt((n[k]||0)/M))})})}
/* shading is always measured against the busiest beat in the whole city, so one neighborhood is not overstated */
function cityMax(){const n={};let m=0;for(const r of D.call)if(!S.kind||r.k===S.kind){n[r.beat]=(n[r.beat]||0)+1;if(n[r.beat]>m)m=n[r.beat]}return m}
function draw(){if(!ready||!root)return;const p=[],f=[];for(const r of shown){if(!r.pin)continue;const o={id:r.id,g:T[r.k][1],sev:T[r.k][2],t:r.t/36e5};(r.src==='fire'?f:p).push(pt([r.x,r.y],o))}
 map.getSource('pts').setData(FC(p));map.getSource('fire').setData(FC(f));
 const fl=['==',['get','neighborhood'],S.hood||''];map.setFilter('hglow',fl);map.setFilter('hline',fl);
 map.setLayoutProperty('bline','visibility',S.show==='all'||S.show==='call'?'visible':'none');
 if(S.at==null)shade(-Infinity,Infinity);else frame(S.at)}

/* ---- play through the dates ---- */
const span=()=>{const b=now(),a=b-S.days*DAY;return [a,b]};
const TRAIL=12;/* hours a report stays lit */
let lastF=0;
function frame(t){S.at=t;const [a,b]=span();$('input[type=range]').value=Math.round((t-a)/(b-a)*1000);$('output').textContent=when(t);$('[data-a=all]').hidden=false;
 if(!ready)return;const h=t/36e5,age=['-',h,['get','t']],trail=TRAIL*Math.max(1,S.days/7);
 const on=v=>['interpolate',['linear'],age,-.001,0,0,v,trail,0];
 map.setPaintProperty('dot','circle-opacity',on(1));map.setPaintProperty('dot','circle-stroke-opacity',on(1));map.setPaintProperty('halo','circle-opacity',on(.75));map.setPaintProperty('fdot','icon-opacity',on(1));
 shade(t-trail*36e5,t,S.shadeMax||(S.shadeMax=Math.max(3,counts(t-DAY,t)[1]/3)))}
const seek=x=>{const [a,b]=span();if(pop)pop.remove();frame(a+(b-a)*x)};
function label(){$('[data-a=play]').textContent=S.play?'Pause':'Play'}
function play(){const [a,b]=span();if(pop)pop.remove();const first=Math.min(...shown.map(r=>r.t).filter(t=>t>=a).concat(b));let t=S.at==null||S.at>=b-6e4?Math.max(a,first-36e5):S.at,last=0;S.play=1;S.shadeMax=0;label();const rate=(b-a)/42e3;
 const step=ts=>{if(!S.play)return;if(!last)last=ts;const dt=ts-last;if(dt>=45){last=ts;t+=Math.min(dt,200)*rate;if(t>=b){frame(b);stop();reset();return}frame(t)}raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
function stop(){S.play=0;cancelAnimationFrame(raf);label()}
function reset(){stop();S.at=null;$('input[type=range]').value=1000;$('output').textContent='All dates';$('[data-a=all]').hidden=true;
 if(ready){map.setPaintProperty('dot','circle-opacity',.95);map.setPaintProperty('dot','circle-stroke-opacity',.95);map.setPaintProperty('halo','circle-opacity',.38);map.setPaintProperty('fdot','icon-opacity',1);shade(-Infinity,Infinity)}}
/* calls from the last two hours send out a soft cream ring */
function pulse(){if(still||!map)return;const loop=ts=>{if(!map)return;if(root.open&&!document.hidden&&S.at==null&&ts-lastF>50){lastF=ts;const p=(ts%2200)/2200;map.setFilter('fpulse',['>=',['get','t'],now()/36e5-2]);map.setPaintProperty('fpulse','circle-radius',6+p*20);map.setPaintProperty('fpulse','circle-stroke-opacity',(1-p)*.9)}else if(S.at!=null&&ts-lastF>300){lastF=ts;map.setPaintProperty('fpulse','circle-stroke-opacity',0)}requestAnimationFrame(loop)};requestAnimationFrame(loop)}

/* ---- location ---- */
function inside(x,y,g){let c=false;const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;for(const p of polys)for(const R of p)for(let i=0,j=R.length-1;i<R.length;j=i++){const a=R[i],b=R[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function hoodAt(x,y){if(!D.hoods)return'';const f=D.hoods.features.find(f=>f.geometry&&inside(x,y,f.geometry));return f?f.properties.neighborhood:''}
function box(g){const b=[[180,90],[-180,-90]],w=c=>{if(typeof c[0]==='number'){b[0][0]=Math.min(b[0][0],c[0]);b[0][1]=Math.min(b[0][1],c[1]);b[1][0]=Math.max(b[1][0],c[0]);b[1][1]=Math.max(b[1][1],c[1])}else c.forEach(w)};w(g);return b}
const fit=(b,z)=>map.fitBounds(b,{padding:36,maxZoom:z||16,duration:still?0:900});
function zoomHood(){if(!ready)return;const f=S.hood&&D.hoods&&D.hoods.features.find(f=>f.properties.neighborhood===S.hood);fit(f?box(f.geometry.coordinates):CITY)}
function fitResults(){if(!ready)return;if(!S.q){zoomHood();return}const c=shown.filter(r=>r.pin).map(r=>[r.x,r.y]);if(c.length)fit(box(c),15.5)}
function go(id){const r=find(id);if(!r)return;if(S.at!=null)reset();$('.cm-map').scrollIntoView({behavior:still?'auto':'smooth',block:'start'});if(!ready)return;
 if(r.pin){map.flyTo({center:[r.x,r.y],zoom:Math.max(map.getZoom(),15),duration:still?0:900});card([r],[r.x,r.y]);return}
 const f=r.src!=='call'&&r.h&&D.hoods&&D.hoods.features.find(f=>f.properties.neighborhood===r.h)||r.beat&&D.beats&&D.beats.features.find(f=>f.properties.beat===r.beat);
 if(f){const b=box(f.geometry.coordinates);fit(b);card([r],[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2]);map.getSource('sel').setData(FC([]))}}
function near(){msg('');if(!navigator.geolocation){msg('This browser does not share its location.');return}
 navigator.geolocation.getCurrentPosition(p=>{const x=p.coords.longitude,y=p.coords.latitude,h=hoodAt(x,y);if(!h){msg('Your location is outside the Seattle neighborhoods on this map.');return}
  me=[x,y];S.hood=h;S.more=12;$('[data-f=hood]').value=h;paint();if(ready){map.getSource('me').setData(FC([pt(me)]));map.flyTo({center:me,zoom:14.5,duration:still?0:900})}},
  ()=>msg('Location is turned off for this site in your browser.'),{maximumAge:6e4,timeout:1e4})}

let built=false,lastPolice=0;
function open(){if(!built){built=true;lastPolice=Date.now();load();build().catch(()=>{const m=$('.cm-map');m.innerHTML='<p class="cm-wait">The map could not load in this browser. The list below has the same records.</p>';$('.cm-play').hidden=true;$('.cm-key').hidden=true})}
 else if(map)setTimeout(()=>map.resize(),30);
 clearInterval(timer);timer=setInterval(()=>{if(document.hidden||!root.isConnected||!root.open||S.play)return;const w=['fire'];if(Date.now()-lastPolice>9e5){lastPolice=Date.now();w.push('crime','call')}load(w)},6e4)}
function halt(){clearInterval(timer);stop()}
/* The Crime Watch page is redrawn from time to time; the map moves into the new page instead of starting over. */
function mount(){const h=document.getElementById('crmapHost');if(!h)return;if(!root)root=shell();if(root.parentNode!==h){h.appendChild(root);if(map)setTimeout(()=>map.resize(),30)}
 if(!mount.done){mount.done=1;let u=location.search;try{u+=performance.getEntriesByType('navigation')[0].name}catch(_){}if(/[?&]map=1\b/.test(u))root.open=true}}
window.CRMAP={mount,_t:{crimeKind,callKind,fireKind,block,fireBlock,S,D,get map(){return map}}};
mount();
})();

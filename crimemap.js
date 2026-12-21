/* Live Police 911 Calls (owner, Dec 21, 2026): map and list at the top of Crime Watch. Built to be easy:
   newest call first, plain words, no settings needed. The reader's browser asks the city directly, so
   there is no scheduled job, no data file and no daily work behind it.
   Feed: "Seattle Police Department 911 Calls for Service", published as public by City of Seattle GIS.
   Past 24 hours, block-level locations, refreshed by the city about every 10 minutes. ORIG_TIME_QUEUED is the
   true call time (calldatetime runs 8 hours ahead, do not use it).
   Left out: welfare checks, medical, suicide, overdose, missing people, animals, parking and paperwork.
   No red. White = violent crime, steel blue = other crime. Brighter = newer. */
(function(){
'use strict';
const FEED='https://utility.arcgis.com/usrsvcs/servers/5dc6326b7a0149979ab447a57cda8d67/rest/services/secure/911IncidentResponses/MapServer/0/query?where=1%3D1&outFields=cadeventnum,ORIG_TIME_QUEUED,calltype,addressblock,beat,precinct&outSR=4326&f=json';
const HOODS='https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/MCPPs_WebMerc/FeatureServer/0/query?where=1%3D1&outSR=4326&geometryPrecision=5&maxAllowableOffset=0.0002&f=geojson&outFields=neighborhood';
const LIB='/lib/maplibre/maplibre-gl',CITY=[[-122.437,47.495],[-122.236,47.736]],HOUR=36e5;
const HN={'DOWNTOWN COMMERCIAL':'Downtown','UNIVERSITY':'University District','SLU/CASCADE':'South Lake Union','CENTRAL AREA/SQUIRE PARK':'Central District','CHINATOWN/INTERNATIONAL DISTRICT':'Chinatown-International District','LAKECITY':'Lake City','SANDPOINT':'Sand Point','BITTERLAKE':'Bitter Lake','EASTLAKE - EAST':'Eastlake','EASTLAKE - WEST':'Eastlake','ROXHILL/WESTWOOD/ARBOR HEIGHTS':'Roxhill and Westwood','JUDKINS PARK/NORTH BEACON HILL':'Judkins Park','MONTLAKE/PORTAGE BAY':'Montlake','MADRONA/LESCHI':'Madrona and Leschi','ROOSEVELT/RAVENNA':'Roosevelt and Ravenna','BRIGHTON/DUNLAP':'Brighton','LAKEWOOD/SEWARD PARK':'Seward Park','CLAREMONT/RAINIER VISTA':'Rainier Vista','FAUNTLEROY SW':'Fauntleroy','COMMERCIAL DUWAMISH':'Duwamish','COMMERCIAL HARBOR ISLAND':'Harbor Island','SODO':'Sodo','BALLARD SOUTH':'Ballard','BALLARD NORTH':'Ballard'};
/* main neighborhood of each police beat, used until the neighborhood outlines have loaded */
const BEAT={B1:'Ballard',B2:'Fremont',B3:'Wallingford',C1:'Capitol Hill',C2:'Miller Park',C3:'Central District',D1:'Belltown',D2:'South Lake Union',D3:'South Lake Union',E1:'Capitol Hill',E2:'Capitol Hill',E3:'First Hill',F1:'High Point',F2:'Roxhill and Westwood',F3:'Highland Park',G1:'First Hill',G2:'Central District',G3:'Judkins Park',J1:'Greenwood',J2:'Ballard',J3:'Roosevelt and Ravenna',K1:'Downtown',K2:'Pioneer Square',K3:'Chinatown-International District',L1:'Lake City',L2:'Northgate',L3:'Lake City',M1:'Downtown',M2:'Downtown',M3:'Downtown',N1:'Bitter Lake',N2:'Bitter Lake',N3:'Northgate',O1:'Sodo',O2:'Sodo',O3:'Georgetown',Q1:'Magnolia',Q2:'Queen Anne',Q3:'Queen Anne',R1:'North Beacon Hill',R2:'Mount Baker',R3:'Columbia City',S1:'New Holly',S2:'Brighton',S3:'Rainier Beach',U1:'University District',U2:'University District',U3:'Sand Point',W1:'North Admiral',W2:'Alaska Junction',W3:'Morgan'};
/* police wording -> plain words. v = violent crime, t = theft and burglary, d = other crime, o = other police calls. First match wins. */
const SKIP=/WELFARE|DOWN PERSON|CHECK FOR DOWN|SUICID|CRISIS|DETOX|INTOX|OVERDOSE|\bOD\b|MISSING|RUNAWAY|FOUND PERSON|ANIMAL|CASUALTY|DOA|ANI\/ALI|HANG UP|UNKNOWN|ASSIST|PREMISE|FOLLOW UP|INFORMATIONAL|REQUEST TO WATCH|PROPERTY - (FOUND|LOST)|STANDBY|CCR|HOSPITAL|ASSIGNED|DIRECTED|TEST CALL|DUTY|OUT TO|NO ANSWER|PARKING|ABANDONED (CAR|VEH)|SERVICE OF|WARRANT|LICENSE INSP|EVENT/;
const W=[[/\bDV\b|DOMESTIC/,'Domestic violence','v'],[/HARAS/,'Harassment','d'],[/ASLT|ASSAULT/,'Assault','v'],[/SHOTS/,'Shots fired','v'],[/SHOOTING/,'Shooting','v'],[/CARJACK/,'Carjacking','v'],[/ROBB/,'Robbery','v'],[/KIDNAP|ABDUCT/,'Kidnapping','v'],[/RAPE|SEX OFF|MOLEST/,'Sexual assault','v'],[/STAB/,'Stabbing','v'],[/HOMICIDE/,'Homicide','v'],[/CHILD/,'Crime against a child','v'],[/FIGHT.*WITH WEAP/,'Fight with weapons','v'],[/FIGHT/,'Fight','v'],[/WEAPN|WEAPON/,'Person with a weapon','v'],[/THREAT(?!.*PHYS SAFETY)/,'Threats','v'],[/BOMB/,'Bomb threat','v'],
 [/COMM(ERCIAL)? BURG|BURG.*(COMM|NON RES)/,'Business burglary','t'],[/^(?!ALARM).*BURG/,'Home burglary','t'],[/SHOPLIFT/,'Shoplifting','t'],[/PLATES?/,'Stolen license plates','t'],[/AUTO THEFT|VEH THEFT/,'Stolen car','t'],[/RECOVERY/,'Stolen car found','t'],[/CAR PROWL/,'Car break-in','t'],[/THEFT/,'Theft','t'],
 [/ARSON/,'Arson','d'],[/DAMAGE|DESTRUCT|GRAFFITI/,'Property damage','d'],[/NARC|DRUG/,'Drugs','d'],[/DUI|D\.U\.I|UNDER INFLUENCE/,'Driving under the influence','d'],[/HIT AND RUN/,'Hit and run','d'],[/ROAD RAGE/,'Road rage','d'],[/ELUD|REFUSE TO STOP|PURSUIT/,'Driver fled police','d'],[/PROWLER/,'Prowler','d'],[/TRESPASS/,'Trespassing','d'],[/LEWD|EXPOS/,'Lewd conduct','d'],[/FRAUD|FORGERY/,'Fraud','d'],[/RECKLESS BURN/,'Reckless burning','d'],[/SUSPICIOUS/,'Suspicious person or vehicle','d'],[/NOISE/,'Noise complaint','o'],[/DISTURB/,'Disturbance','d'],
 [/COLLISION|MVC/,'Car crash','o'],[/WIRES DOWN/,'Power lines down','o'],[/TREES? DOWN/,'Tree down','o'],[/ALARM.*(HOLD|PANIC|DURESS|ROBB)/,'Panic alarm','o'],[/ALARM/,'Burglar alarm','o'],[/EXPLOSION/,'Explosion reported','o'],[/TRAFFIC STOP|MOVING VIOL/,'Traffic stop','o'],[/BLOCKING/,'Road blocked','o'],[/SIGNALS?/,'Traffic signal out','o'],[/OPEN - BUILD|OPEN DOOR/,'Open door or building','o'],[/DEMONSTRAT|CROWD/,'Demonstration','o'],[/HAZ/,'Safety hazard','o'],[/NUISANCE|MISCHIEF/,'Nuisance','o'],[/HARBOR|WATER EMERG/,'Harbor patrol call','o'],[/FIREWORKS/,'Fireworks','o']];
const plain=c=>{const t=String(c||'').toUpperCase().replace(/\([^)]*\)/g,'');if(!t||SKIP.test(t))return null;for(const w of W)if(w[0].test(t))return [w[1],w[2]];return null};
/* what was reported, in one plain sentence taken from the police code and its own notes */
const N=[[/HARAS/,'Someone being harassed.'],[/ASLT.*WITH OR W\/O/,'An assault, with or without a weapon. Not a shooting.'],[/ASLT.*CRITICAL/,'An assault police marked critical. Not a shooting.'],[/SHOTS HEARD.*PROGRESS/,'Gunshots heard, reported as happening at that moment.'],[/SHOTS HEARD.*DELAY/,'Gunshots heard, reported some time afterward.'],[/DRIVE BY/,'A drive-by shooting. No injuries reported.'],[/CARJACK/,'A car taken from its driver by force or threat.'],[/ROBB.*CRITICAL/,'A robbery by force or threat, marked critical by police.'],[/ROBB/,'A robbery by force or threat.'],[/FIGHT.*WITH WEAP/,'A fight with weapons involved.'],[/FIGHT.*PHYSICAL/,'A physical fight. No weapons reported.'],[/WEAPN|WEAPON/,'Someone with a gun or other deadly weapon. No threat or assault reported.'],[/THREATS/,'Threats made in person, by phone or in writing.'],
 [/BURG.*OCCUPIED/,'A break-in at an occupied home.'],[/BURG.*RESD/,'A break-in at a home, or at a garage or shed on the property.'],[/COMM(ERCIAL)? BURG/,'A break-in at a business.'],[/SHOPLIFT(?!.*OR SVCS)/,'Goods stolen from a store.'],[/PLATES/,'License plates stolen or lost.'],[/VEH THEFT|AUTO THEFT/,'A vehicle reported stolen.'],[/RECOVERY/,'A stolen vehicle was found.'],[/THEFT/,'Property stolen. Not shoplifting.'],
 [/ARSON/,'A fire reported as set on purpose.'],[/RECKLESS BURN/,'An unsafe or illegal fire.'],[/DAMAGE|DESTRUCT/,'Property damaged on purpose or by accident.'],[/NARC/,'Drug use, drug sales or drug loitering.'],[/DUI/,'A driver suspected of being drunk or on drugs.'],[/HIT AND RUN/,'A driver left the scene of a crash.'],[/ROAD RAGE/,'A conflict between drivers.'],[/TRESPASS/,'Someone on property without permission.'],[/SUSPICIOUS STOP/,'An officer stopped someone suspicious.'],[/SUSPICIOUS/,'A suspicious person, vehicle or incident.'],[/FRAUD/,'A fraud or scam.'],[/DISTURB/,'A person or group causing a disturbance.'],[/COLLISION/,'A vehicle crash.'],[/WIRES/,'Power, phone or cable lines down.'],[/TREES/,'A tree down on public property.'],[/ALARM.*BURG/,'A burglar alarm went off. Many turn out to be false.'],[/ALARM/,'A panic or hold-up alarm went off. Many turn out to be false.'],[/EXPLOSION/,'A loud blast or explosion reported.'],[/TRAFFIC STOP/,'An officer pulled a driver over.'],[/NOISE/,'A noise complaint.']];
const note=c=>{const t=String(c||'').toUpperCase(),f=N.find(x=>x[0].test(t));return [f?f[1]:'',/^TRU\b/.test(t)?'Report taken by phone.':'',/CRITICAL/.test(t)&&!(f&&/critical/.test(f[1]))?'Marked critical by police.':''].filter(Boolean).join(' ')};
const PCT={NORTH:'North',SOUTH:'South',EAST:'East',WEST:'West',SW:'Southwest'};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>String(s||'').toLowerCase().replace(/(^|[\s/(\-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Nw|Ne|Sw|Se)\b/g,m=>m.toUpperCase());
const street=s=>cap(s).replace(/\bAv\b/g,'Ave').replace(/\bWy\b/g,'Way').replace(/\bBv\b/g,'Blvd').replace(/\bPkwy\b/g,'Parkway').replace(/\b(\d+) (?=(Ave|St|Pl|Dr|Ct|Ln|Way|Blvd)\b)/g,(m,n)=>{const k=n%100,j=n%10;return n+(k>10&&k<14?'th':j===1?'st':j===2?'nd':j===3?'rd':'th')+' '}).replace(/\bM L King Jr\b/,'Martin Luther King Jr');
const where=a=>{const m=/^(\d*)XX BLOCK OF (.+)$/i.exec(String(a||'').trim());return m?(m[1]?m[1]+'00':'First')+' block of '+street(m[2]):String(a||'').split('/').map(x=>street(x.trim())).filter(Boolean).join(' and ')};
const T0=()=>S.at||Date.now();
const ago=t=>{const m=Math.max(1,Math.round((T0()-t)/6e4));return m<60?m+' min ago':Math.round(m/60)+(Math.round(m/60)===1?' hour ago':' hours ago')};
const clock=t=>new Date(t).toLocaleTimeString('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit'});

const S={hood:'',type:'crime',open:'',q:'',at:0,alert:false};
/* the reader's own neighborhood and type choice, kept in this browser only */
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem('lc-'+k)||'';v?localStorage.setItem('lc-'+k,v):localStorage.removeItem('lc-'+k)}catch(_){return''}};
S.hood=keep('hood')||'';{const t=keep('type');if(['crime','v','t','all'].includes(t))S.type=t}
let root=null,calls=[],hoods=null,map=null,ready=false,pop=null,checked=0,failed=0,spot=-1,touched=0,started=false,still=false,lastOk=0;
try{still=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(_){}
const $=s=>root.querySelector(s);
const get=u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
function read(j){const seen=new Set(calls.map(c=>c.id)),first=!calls.length,out=[],ids=new Set();
 for(const f of j.features||[]){const a=f.attributes,g=f.geometry,p=plain(a.calltype),t=+a.ORIG_TIME_QUEUED;if(!p||!g||!(g.y>47&&g.y<48)||!(g.x<-122&&g.x>-123)||ids.has(a.cadeventnum)||Date.now()-t>25*HOUR||t>Date.now()+3e5)continue;ids.add(a.cadeventnum);
  out.push({id:String(a.cadeventnum),what:p[0],g:p[1],note:note(a.calltype),pct:PCT[a.precinct]||'',t,where:where(a.addressblock),beat:a.beat,x:g.x,y:g.y,hood:hoodAt(g.x,g.y)||BEAT[a.beat]||'',fresh:!first&&!seen.has(String(a.cadeventnum))})}
 return out.sort((a,b)=>b.t-a.t)}
async function load(){try{const j=await get(FEED);if(j.error)throw new Error(j.error.code);calls=read(j);failed=0;lastOk=Date.now();ring()}catch(_){failed=1}checked=Date.now();if(!S.at)paint();openShared()}
const words=c=>c._w||(c._w=[c.what,c.note,c.where,c.hood,c.pct+' precinct','beat '+c.beat].join(' ').toLowerCase());
const pass=c=>(!S.at||c.t<=S.at&&c.t>S.at-24*HOUR)&&(!S.hood||c.hood===S.hood)&&(!S.q||S.q.split(/\s+/).every(w=>words(c).includes(w)))&&(S.type==='all'||(S.type==='crime'?c.g!=='o':c.g===S.type));
let shown=[];
function paint(){if(!root)return;shown=calls.filter(pass);busy();
 const H=[...new Set(calls.map(c=>c.hood).filter(Boolean).concat(S.hood||[]))].sort(),sel=$('[data-f=hood]'),sig=H.join('|');
 if(sel.dataset.s!==sig){sel.dataset.s=sig;sel.innerHTML='<option value="">All of Seattle</option>'+H.map(h=>`<option value="${E(h)}"${h===S.hood?' selected':''}>${E(h)}</option>`).join('')}
 $('.lc-stat').innerHTML=S.at?`Replay: ${E(new Date(S.at).toLocaleString('en-US',{timeZone:'America/Los_Angeles',weekday:'long',hour:'numeric',minute:'2-digit'}))}`:failed&&!lastOk?'The city feed is not answering. Trying again.':lastOk?`<i class="lc-dot"></i>Live. Updated ${E(clock(lastOk))} Seattle time`:'Loading';
 const L=$('.lc-list'),top=L.scrollTop;
 L.innerHTML=(S.at?shown.slice(0,20):shown).map(c=>`<button type="button" class="lc-row g-${c.g}${c.fresh?' new':''}" data-id="${E(c.id)}" aria-expanded="${S.open===c.id}"><time>${E(ago(c.t))}</time><span><b>${E(c.what)}</b><span>${E(c.where)}${c.hood?', '+E(c.hood):''}</span>${c.note?`<em>${E(c.note)}</em>`:''}</span><i aria-hidden="true">${S.open===c.id?'\u2212':'+'}</i></button>${S.open===c.id?`<div class="lc-more">${more(c)}</div>`:''}`).join('')||`<p class="empty">${lastOk?S.at?'No calls yet at this hour.':S.q?'No calls match that search in the past 24 hours.':'No calls of this kind here in the past 24 hours.':failed?'The city feed is not answering. Trying again.':'Loading the latest calls.'}</p>`;
 L.scrollTop=top;draw();mark()}
const FC=f=>({type:'FeatureCollection',features:f}),pt=(c,p)=>({type:'Feature',geometry:{type:'Point',coordinates:c},properties:p||{}});
function draw(){if(!ready)return;const n=T0();map.getSource('c').setData(FC(shown.slice().reverse().map(c=>pt([c.x,c.y],{id:c.id,v:c.g==='v'?1:0,h:Math.min(24,(n-c.t)/HOUR)}))))}

/* ---- the list and the map point at the same call; it steps through the newest ones until someone touches it ---- */
function mark(){root.querySelectorAll('.lc-row.on').forEach(e=>e.classList.remove('on'));const c=shown[spot];if(!c)return;const e=root.querySelector(`.lc-row[data-id="${c.id}"]`);if(e)e.classList.add('on')}
function show(c){if(!map)return;if(pop)pop.remove();pop=new maplibregl.Popup({maxWidth:'210px',className:'lc-pop',offset:12,closeButton:false,focusAfterOpen:false,closeOnClick:false}).setLngLat([c.x,c.y]).setHTML(`<b>${E(c.what)}</b><span>${E(c.where)}</span><span>${E(ago(c.t))}</span>`).addTo(map)}
function step(){if(!ready||still||S.at||document.hidden||!root.isConnected||!shown.length)return;const idle=Date.now()-touched;if(S.open||touched&&idle<45e3)return;if(touched){touched=0;zoomHood()}spot=(spot+1)%Math.min(8,shown.length);show(shown[spot]);mark()}
/* ---- details for one call, loaded only when a reader opens it ---- */
const DATA='https://data.seattle.gov/resource/',DET={},LATR=.0014,LONR=.0021;/* about 500 feet each way */
const kind=d=>/not reportable|all other offenses|animal|pornograph|prostitut|family offenses|liquor|curfew|^-$/i.test(d)?'':/homicide|murder|manslaughter/i.test(d)?'Homicide':/rape|fondling|sodomy|sexual/i.test(d)?'Sexual assault':/robbery/i.test(d)?'Robbery':/no contact/i.test(d)?'Protection order broken':/aggravated assault/i.test(d)?'Serious assault':/assault/i.test(d)?'Assault':/intimidation/i.test(d)?'Threats':/weapon/i.test(d)?'Weapons':/burglary/i.test(d)?'Burglary':/^motor vehicle theft/i.test(d)?'Stolen car':/motor vehicle/i.test(d)?'Theft from a car':/shoplift/i.test(d)?'Shoplifting':/fraud|identity|swindle|impersonat|counterfeit|extortion|embezzle|hacking/i.test(d)?'Fraud':/theft|larceny|pocket|purse|stolen property/i.test(d)?'Theft':/vandalism/i.test(d)?'Property damage':/arson/i.test(d)?'Arson':/drug/i.test(d)?'Drugs':/driving under/i.test(d)?'Driving under the influence':/trespass/i.test(d)?'Trespassing':/disorderly/i.test(d)?'Disturbance':/kidnap/i.test(d)?'Kidnapping':'';
const pac=t=>new Date(t).toLocaleString('sv-SE',{timeZone:'America/Los_Angeles'}).replace(' ','T');
const nearBy=(a,b)=>Math.abs(a.y-b.y)<LATR&&Math.abs(a.x-b.x)<LONR;
const soda=(id,o)=>get(DATA+id+'.json?'+Object.keys(o).map(k=>'$'+k+'='+encodeURIComponent(o[k])).join('&'));
/* nearest working City of Seattle street camera. Dead cameras send a small notice picture instead, so those sizes are skipped. */
const CAMS='https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/StormResponse_TrafficCameras/FeatureServer/0/query?where=OWNERSHIP%3D%27SDOT%27&outFields=URL,LOCATION&outSR=4326&geometryPrecision=5&f=json';
const feet=(a,b)=>Math.hypot((a.y-b.y)*364800,(a.x-b.x)*246000),far=f=>f<1000?Math.max(50,Math.round(f/50)*50)+' feet':(f/5280).toFixed(1)+' miles';
let cams=null;const camList=()=>cams||(cams=get(CAMS).then(j=>(j.features||[]).map(f=>({u:String(f.attributes.URL||'').trim().replace(/^http:/,'https:'),at:String(f.attributes.LOCATION||'').replace(/\s*[&@]\s*/g,' and ').replace(/\s+(NS|EW)$/,''),x:f.geometry&&f.geometry.x,y:f.geometry&&f.geometry.y})).filter(c=>/^https:\/\/www\.seattle\.gov\/trafficcams\/images\/[^?#]+\.jpe?g$/i.test(c.u)&&c.y)).catch(()=>{cams=null;return[]}));
const picture=u=>new Promise(ok=>{const i=new Image(),t=setTimeout(()=>ok(false),8000);i.onload=()=>{clearTimeout(t);ok(i.naturalWidth>400)};i.onerror=()=>{clearTimeout(t);ok(false)};i.src=u});
async function camera(c,d){const L=(await camList()).map(k=>({k,f:feet(k,c)})).filter(x=>x.f<2000).sort((a,b)=>a.f-b.f).slice(0,5);for(const x of L){const u=x.k.u+'?'+Date.now();if(await picture(u)){d.cam={u:x.k.u,src:u,at:x.k.at,f:x.f};if(S.open===c.id)paint();return}}}
/* a new picture every minute while the call is open */
setInterval(()=>{const d=S.open&&DET[S.open];if(!d||!d.cam||document.hidden||!root||!root.isConnected)return;const u=d.cam.u+'?'+Date.now();picture(u).then(ok=>{if(!ok)return;d.cam.src=u;const i=root.querySelector('.lc-cam img');if(i)i.src=u})},6e4);
const SITE='https://theguitardougreport.com/',link=c=>SITE+'?go=crime&call='+encodeURIComponent(c.id),said=c=>`${c.what}, ${c.where}${c.hood?', '+c.hood:''}, ${clock(c.t)}. Live Seattle police 911 calls`;
const radio=c=>/East|West/.test(c.pct)?['Listen to '+c.pct+' Precinct police radio','https://www.broadcastify.com/listen/feed/40168']:['Listen to Seattle police radio','https://broadcastify.com/listen/ctid/2974/publicsafety'];
async function share(id,b){const c=calls.find(x=>x.id===id);if(!c)return;const u=link(c);if(navigator.share&&/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)){try{await navigator.share({title:said(c),text:said(c),url:u})}catch(_){}return}try{await navigator.clipboard.writeText(said(c)+' '+u);b.textContent='Copied'}catch(_){prompt('Copy this link',u)}setTimeout(()=>{b.textContent='Copy Link'},2500)}
async function detail(c){if(DET[c.id])return;const d=DET[c.id]={};camera(c,d);const f=v=>Math.abs(v).toFixed(5);
 const area=`latitude between '${f(c.y-LATR)}' and '${f(c.y+LATR)}' AND longitude between '-${f(Math.abs(c.x)-LONR)}' and '-${f(Math.abs(c.x)+LONR)}'`;
 const jobs=[soda('tazs-3rd5',{select:'nibrs_offense_code_description as d,count(distinct report_number) as n',where:`offense_date>'${pac(Date.now()-30*24*HOUR)}' AND ${area}`,group:'d',limit:80}).then(R=>{const m={};R.forEach(r=>{const k=kind(r.d||'');if(k)m[k]=(m[k]||0)+(+r.n)});d.past=Object.entries(m).sort((a,b)=>b[1]-a[1])}).catch(()=>{d.past=null})];
 if(c.g==='v'||/crash|Hit and run/i.test(c.what))jobs.push(soda('kzjm-xkqj',{select:'type,datetime',where:`datetime between '${pac(c.t-20*6e4)}' and '${pac(c.t+60*6e4)}' AND ${area}`,order:'datetime',limit:10}).then(R=>{const x=R.find(r=>/violence|medic|aid|mvi/i.test(r.type)&&!/alarm|hang/i.test(r.type));if(x)d.med=(/violence/i.test(x.type)?'Fire department sent to a scene of violence':/medic/i.test(x.type)?'Medics sent':'Fire department aid crew sent')+' within about 500 feet at '+new Date(x.datetime.slice(0,19)+'Z').toLocaleTimeString('en-US',{timeZone:'UTC',hour:'numeric',minute:'2-digit'})+'.'}).catch(()=>{}));
 await Promise.all(jobs);d.done=1;if(S.open===c.id)paint()}
function more(c){const d=DET[c.id]||{},near=calls.filter(o=>o.id!==c.id&&nearBy(o,c)&&!/Power lines|Tree down/.test(o.what)).slice(0,5),L=[];
 const row=(k,v)=>L.push(`<dt>${k}</dt><dd>${v}</dd>`);
 row('Called in',E(new Date(c.t).toLocaleString('en-US',{timeZone:'America/Los_Angeles',weekday:'long',hour:'numeric',minute:'2-digit'})));
 row('Police area',E([c.pct?c.pct+' Precinct':'',c.beat?'Beat '+c.beat:''].filter(Boolean).join(', ')));
 if(d.med)row('Medical help',E(d.med));
 row('Other calls close by, past 24 hours',near.length?near.map(o=>E(o.what+', '+clock(o.t))).join('<br>'):'None');
 row('Crime reports within about 500 feet, past 30 days',!d.done?'Loading':d.past===null?'Not available right now':d.past.length?d.past.slice(0,7).map(x=>E(x[0]+': '+x[1])).join('<br>'):'None released');
 const k=d.cam,[rt,ru]=radio(c),ue=encodeURIComponent(link(c));
 return `${k?`<figure class="lc-cam"><img src="${E(k.src)}" alt="City street camera at ${E(k.at)}"><figcaption><b>Live street camera</b> at ${E(k.at)}, about ${far(k.f)} away. Shows the street now, not at the time of the call. City of Seattle.</figcaption></figure>`:''}<dl>${L.join('')}</dl><p class="lc-links"><a href="${ru}" target="_blank" rel="noopener">${E(rt)}</a><a href="https://www.google.com/maps/search/?api=1&query=${c.y.toFixed(5)},${c.x.toFixed(5)}" target="_blank" rel="noopener">Open this block in Google Maps</a></p><p class="lc-share"><span>Share</span><a href="https://www.facebook.com/sharer/sharer.php?u=${ue}" target="_blank" rel="noopener">Facebook</a><a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(said(c))}&url=${ue}" target="_blank" rel="noopener">X</a><button type="button" data-share="${E(c.id)}">Copy Link</button></p>`}
function toggle(id){const c=calls.find(x=>x.id===id);if(!c)return;S.open=S.open===id?'':id;touched=Date.now();if(S.open)detail(c);paint();if(S.open){pickCall(id,true);const L=$('.lc-list'),e=root.querySelector(`.lc-row[data-id="${id}"]`);if(e)L.scrollTo({top:e.offsetTop-L.offsetTop,behavior:still?'auto':'smooth'})}}
function pickCall(id,fly){const i=shown.findIndex(c=>c.id===id);if(i<0)return;touched=Date.now();spot=i;mark();const c=shown[i];if(!ready)return;if(fly)map.flyTo({center:[c.x,c.y],zoom:14.5,duration:still?0:900});show(c)}
const box=g=>{const b=[[180,90],[-180,-90]],w=c=>{if(typeof c[0]==='number'){b[0][0]=Math.min(b[0][0],c[0]);b[0][1]=Math.min(b[0][1],c[1]);b[1][0]=Math.max(b[1][0],c[0]);b[1][1]=Math.max(b[1][1],c[1])}else c.forEach(w)};w(g);return b};
const nameOf=n=>HN[n]||cap(n);
function zoomHood(){if(!ready)return;const F=S.hood&&hoods?hoods.features.filter(f=>f.geometry&&nameOf(f.properties.neighborhood)===S.hood):[];map.setFilter('hood',['in',['get','neighborhood'],['literal',F.map(f=>f.properties.neighborhood)]]);map.fitBounds(F.length?box(F.map(f=>f.geometry.coordinates)):CITY,{padding:F.length?26:8,maxZoom:15,duration:still?0:900})}
function inside(x,y,g){let c=false;for(const p of g.type==='Polygon'?[g.coordinates]:g.coordinates)for(const R of p)for(let i=0,j=R.length-1;i<R.length;j=i++){const a=R[i],b=R[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function hoodAt(x,y){if(!hoods)return'';const f=hoods.features.find(f=>f.geometry&&inside(x,y,f.geometry));return f?nameOf(f.properties.neighborhood):''}

function style(tj){const z=(...a)=>['interpolate',['exponential',1.5],['zoom'],...a],B=['Noto Sans Bold'],R=['Noto Sans Regular'];
 const road=(id,cls,col,w,min)=>({id,type:'line',source:'base','source-layer':'transportation',minzoom:min||0,filter:['in',['get','class'],['literal',cls]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':col,'line-width':w}});
 const L=[{id:'bg',type:'background',paint:{'background-color':'#122440'}}];
 if(tj)L.push({id:'water',type:'fill',source:'base','source-layer':'water',paint:{'fill-color':'#060E1B'}},road('r4',['minor','service'],'#20385C',z(12,.3,16,5),12),road('r3',['tertiary','secondary'],'#29466F',z(10,.4,16,8),11),road('r2',['primary','trunk'],'#33547F',z(9,.5,16,10)),road('r1',['motorway'],'#41658F',z(8,.8,16,12)));
 L.push({id:'hood',type:'line',source:'hoods',filter:['==',['get','neighborhood'],''],paint:{'line-color':'#fff','line-width':1.5}});
 if(tj)L.push({id:'rn',type:'symbol',source:'base','source-layer':'transportation_name',minzoom:13,layout:{'text-field':['get','name'],'text-font':R,'text-size':z(13,10,17,14),'symbol-placement':'line'},paint:{'text-color':'#B9C9DE','text-halo-color':'#0A1628','text-halo-width':1.4}},
  {id:'pn',type:'symbol',source:'names',maxzoom:15,layout:{'text-field':['get','name'],'text-font':B,'text-size':z(9,9,14,15),'text-max-width':7,'text-padding':5,'symbol-sort-key':['get','o']},paint:{'text-color':'#C9D6E6','text-halo-color':'#0A1628','text-halo-width':1.5}});
 const age=(a,b,c)=>['interpolate',['linear'],['get','h'],0,a,1,a,3,b,24,c],col=['case',['==',['get','v'],1],'#FFFFFF','#8FB8EA'];
 L.push({id:'glow',type:'circle',source:'c',filter:['<=',['get','h'],3],paint:{'circle-color':col,'circle-blur':1,'circle-radius':age(20,12,8),'circle-opacity':age(.6,.25,0)}},
  {id:'ring',type:'circle',source:'c',filter:['<=',['get','h'],1],paint:{'circle-color':'rgba(0,0,0,0)','circle-stroke-color':col,'circle-stroke-width':1.5,'circle-radius':8,'circle-stroke-opacity':0}},
  {id:'dot',type:'circle',source:'c',paint:{'circle-color':col,'circle-radius':['interpolate',['linear'],['zoom'],9,age(5.5,4,2.6),15,age(10,8,6.5)],'circle-opacity':age(1,.9,.5),'circle-stroke-color':'#0A1628','circle-stroke-width':.8}},
  {id:'me',type:'circle',source:'me',paint:{'circle-color':'#fff','circle-stroke-color':'#3F7BD0','circle-stroke-width':4,'circle-radius':6}});
 const names=FC(!hoods?[]:hoods.features.filter(f=>f.geometry).map(f=>{const b=box(f.geometry.coordinates);return pt([(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2],{name:nameOf(f.properties.neighborhood),o:-(b[1][0]-b[0][0])*(b[1][1]-b[0][1])})}));
 const src={hoods:{type:'geojson',data:hoods||FC([])},names:{type:'geojson',data:names},c:{type:'geojson',data:FC([])},me:{type:'geojson',data:FC([])}};
 if(tj)src.base={type:'vector',tiles:tj.tiles,maxzoom:tj.maxzoom||14,attribution:'<a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>'};
 return {version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:src,layers:L}}
const lib=()=>window.maplibregl?Promise.resolve():new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href=LIB+'.css';document.head.appendChild(c);const s=document.createElement('script');s.src=LIB+'.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function build(){const [h,tj]=await Promise.all([get(HOODS).catch(()=>null),get('https://tiles.openfreemap.org/planet').catch(()=>null),lib()]);
 if(h&&h.features){hoods=h;calls.forEach(c=>{c.hood=hoodAt(c.x,c.y)||c.hood});paint()}
 const el=$('.lc-map');el.innerHTML='';
 map=new maplibregl.Map({container:el,style:style(tj),bounds:CITY,fitBoundsOptions:{padding:8},maxBounds:[[-122.8,47.3],[-121.9,47.92]],minZoom:8.5,maxZoom:17,cooperativeGestures:true,dragRotate:false,pitchWithRotate:false,attributionControl:{compact:false}});
 map.touchZoomRotate.disableRotation();map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
 map.on('load',()=>{ready=true;draw();if(S.hood)zoomHood();if(!still){setTimeout(step,900);setInterval(step,5000);pulse()}});
 ['dragstart','zoomstart'].forEach(k=>map.on(k,e=>{if(e.originalEvent)touched=Date.now()}));
 map.on('click',e=>{const f=map.queryRenderedFeatures([[e.point.x-8,e.point.y-8],[e.point.x+8,e.point.y+8]],{layers:['dot']});if(f.length){const id=f[f.length-1].properties.id;if(S.open!==id)toggle(id)}});
 map.on('mouseenter','dot',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','dot',()=>map.getCanvas().style.cursor='')}
function pulse(){let last=0;const f=ts=>{if(ts-last>50&&!document.hidden&&root.isConnected){last=ts;const p=(ts%2000)/2000;map.setPaintProperty('ring','circle-radius',6+p*20);map.setPaintProperty('ring','circle-stroke-opacity',(1-p)*.9)}requestAnimationFrame(f)};requestAnimationFrame(f)}
/* a search moves the map to what it found */
function fitFound(){if(!ready)return;if(!S.q||!shown.length){zoomHood();return}map.fitBounds(box(shown.map(c=>[c.x,c.y])),{padding:40,maxZoom:14.5,duration:still?0:900})}
function near(){say('');if(!navigator.geolocation){say('This browser does not share its location.');return}
 navigator.geolocation.getCurrentPosition(p=>{const x=p.coords.longitude,y=p.coords.latitude,h=hoodAt(x,y);if(!h){say('Your location is outside Seattle.');return}S.hood=h;keep('hood',h);$('[data-f=hood]').dataset.s='';paint();touched=0;zoomHood();if(ready)map.getSource('me').setData(FC([pt([x,y])]))},()=>say('Location is turned off for this site in your browser.'),{maximumAge:6e4,timeout:1e4})}

/* ---- the busiest neighborhoods in the past six hours; each name is a button ---- */
function busy(){const el=$('.lc-busy');if(!el)return;const n={};calls.forEach(c=>{if(c.g!=='o'&&c.hood&&c.t<=T0()&&T0()-c.t<6*HOUR)n[c.hood]=(n[c.hood]||0)+1});const L=Object.entries(n).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);const h=L.length?'<b>Busiest past 6 hours</b>'+L.map(x=>`<button type="button" data-hood="${E(x)}">${E(x)}</button>`).join(''):'';if(el.dataset.s!==h){el.dataset.s=h;el.innerHTML=h}}
/* ---- Alert Me: a short tone, and a notice where the browser allows it, for each new call that fits the choices above ---- */
let audio=null;
function tone(){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const t=audio.currentTime+.02;[[660,0],[880,.16]].forEach(([f,d])=>{const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.22,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.15);o.connect(g);g.connect(audio.destination);o.start(t+d);o.stop(t+d+.17)})}catch(_){}}
function ring(){if(!S.alert)return;const N=calls.filter(c=>c.fresh&&pass(c));if(!N.length)return;tone();const c=N[0];say(`New call: ${c.what}, ${c.where}${c.hood?', '+c.hood:''}.`);try{if('Notification' in window&&Notification.permission==='granted'){const n=new Notification(c.what+(N.length>1?` and ${N.length-1} more`:''),{body:c.where+(c.hood?', '+c.hood:''),tag:'lc-'+c.id});n.onclick=()=>{focus();if(S.open!==c.id)toggle(c.id);n.close()}}}catch(_){}}
function alertMe(){S.alert=!S.alert;const b=$('[data-a=alert]');b.textContent=S.alert?'Alerts On':'Alert Me';b.setAttribute('aria-pressed',String(S.alert));if(!S.alert){say('');return}tone();say(`You will hear this tone for each new call${S.hood?' in '+S.hood:''} while this page is open.`);try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(_){}}
const say=t=>{const m=$('.lc-msg');m.textContent=t;m.hidden=!t};
/* ---- Replay: the past 24 hours in about 45 seconds; the map and list show each call as it came in ---- */
let playing=0;
function replay(){if(S.at){endReplay();return}if(pop)pop.remove();S.open='';spot=-1;touched=0;zoomHood();const end=Date.now(),start=end-24*HOUR;S.at=start+6e4;$('[data-a=replay]').textContent='Stop Replay';root.classList.add('replay');let last=0,drawn=0;const run=ts=>{if(!S.at)return;if(last)S.at+=Math.min(ts-last,250)*(24*HOUR/45e3);last=ts;if(S.at>=end){endReplay();return}if(ts-drawn>140){drawn=ts;$('.lc-list').scrollTop=0;paint();const c=$('.lc-clock');c.hidden=false;c.textContent=new Date(S.at).toLocaleString('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'numeric',minute:'2-digit'})}playing=requestAnimationFrame(run)};playing=requestAnimationFrame(run)}
function endReplay(){cancelAnimationFrame(playing);S.at=0;$('[data-a=replay]').textContent='Replay 24 Hours';root.classList.remove('replay');$('.lc-clock').hidden=true;paint()}
/* a shared link opens its own call */
let asked='';try{asked=(location.search+' '+(performance.getEntriesByType('navigation')[0]||{}).name).match(/[?&]call=(\w{1,20})/)[1]}catch(_){}
function openShared(){if(!asked||!calls.length)return;const id=asked;asked='';const c=calls.find(x=>x.id===id);if(!c){say('That call is more than 24 hours old and has left the police feed. These are the newest calls.');return}S.hood='';S.q='';S.type=c.g==='o'?'all':'crime';$('[data-f=type]').value=S.type;$('[data-f=hood]').dataset.s='';toggle(id);setTimeout(()=>root.scrollIntoView({block:'start'}),400)}

/* Full Page: the section moves on top of the page and fills the window; works on phones too. Escape or Close returns it. */
let isFull=false,backY=0;
function full(on){if(on===isFull)return;isFull=on;const b=$('[data-a=full]'),h=document.getElementById('crmapHost');if(on){backY=scrollY;if(h)h.style.minHeight=root.offsetHeight+'px';document.body.appendChild(root)}else if(h){h.appendChild(root);h.style.minHeight=''}
 root.classList.toggle('full',on);document.documentElement.classList.toggle('lc-lock',on);b.textContent=on?'Close Full Page':'Full Page';b.setAttribute('aria-pressed',String(on));if(!on)scrollTo(0,backY);b.focus({preventScroll:true});
 if(map){on?map.cooperativeGestures.disable():map.cooperativeGestures.enable();map.resize();const c=calls.find(x=>x.id===S.open);if(c)map.jumpTo({center:[c.x,c.y]});else zoomHood()}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isFull)full(false)});
function shell(){const d=document.createElement('section');d.id='livecalls';d.setAttribute('aria-labelledby','lcH');
 d.innerHTML=`<div class="lc-head"><h3 id="lcH">Live Police 911 Calls</h3><p class="lc-stat" role="status">Loading</p></div>
 <div class="lc-bar"><select data-f="hood" aria-label="Neighborhood"><option value="">All of Seattle</option></select>
 <select data-f="type" aria-label="Type of call"><option value="crime">All crime</option><option value="v">Violent crime</option><option value="t">Theft and burglary</option><option value="all">Every police call</option></select>
 <input type="search" data-f="q" placeholder="Search street or crime" aria-label="Search street, neighborhood, precinct or type of crime" autocomplete="off"></div>
 <div class="lc-tools"><button type="button" data-a="me">Near Me</button><button type="button" data-a="alert" aria-pressed="false">Alert Me</button><button type="button" data-a="replay">Replay 24 Hours</button><button type="button" data-a="full" aria-pressed="false">Full Page</button></div><p class="lc-busy"></p><p class="lc-msg" role="status" hidden></p>
 <div class="lc-main"><output class="lc-clock" hidden></output><div class="lc-map" aria-label="Map of police 911 calls in Seattle in the past 24 hours"><p class="empty">Loading the map.</p></div><div class="lc-list" tabindex="0" aria-label="Police 911 calls, newest first"></div></div>
 <p class="lc-key"><span><i class="kv"></i>Violent crime</span><span><i class="kt"></i>Other crime</span><span>Glowing: past hour. Small: earlier today.</span></p>
 <p class="lc-src">Source: <a href="https://www.seattle.gov/police/information-and-data/data/online-crime-maps" target="_blank" rel="noopener">Seattle Police 911 calls</a>, past 24 hours. The city adds new calls about every 10 minutes.</p>`;
 let qt=0;d.addEventListener('input',e=>{if(e.target.dataset.f!=='q')return;clearTimeout(qt);qt=setTimeout(()=>{S.q=e.target.value.trim().toLowerCase();S.open='';spot=-1;touched=0;if(pop)pop.remove();$('.lc-list').scrollTop=0;paint();fitFound()},200)});
 d.querySelector('[data-f=type]').value=S.type;
 d.addEventListener('change',e=>{const f=e.target.dataset.f;if(!f||f==='q')return;S[f]=e.target.value;keep(f,S[f]);S.open='';spot=-1;touched=0;if(pop)pop.remove();$('.lc-list').scrollTop=0;paint();zoomHood()});
 d.addEventListener('click',e=>{const b=e.target.closest('[data-id],[data-a],[data-hood],[data-share]');if(!b)return;const k=b.dataset;
  if(k.share)share(k.share,b);else if(k.hood!==undefined){S.hood=S.hood===k.hood?'':k.hood;keep('hood',S.hood);S.open='';spot=-1;touched=0;$('[data-f=hood]').dataset.s='';$('.lc-list').scrollTop=0;paint();zoomHood()}
  else if(k.id){if(S.at)endReplay();toggle(k.id)}else if(k.a==='full')full(!isFull);else if(k.a==='alert')alertMe();else if(k.a==='replay')replay();else near()});
 return d}
/* Crime Watch is redrawn from time to time; the section moves into the new page instead of starting over. */
function mount(){const h=document.getElementById('crmapHost');if(!h)return;if(!root)root=shell();if(isFull)return;if(root.parentNode!==h){h.appendChild(root);if(map)setTimeout(()=>map.resize(),30)}
 if(started)return;started=true;load();
 build().catch(()=>{$('.lc-map').innerHTML='<p class="empty">The map cannot be drawn in this browser. The list has every call.</p>'});
 setInterval(()=>{if(!document.hidden&&root.isConnected)load()},6e4);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&root.isConnected&&Date.now()-checked>5e4)load()})}
window.CRMAP={mount,_t:{plain,note,where,S,get calls(){return calls},get shown(){return shown},get map(){return map}}};
mount();
})();

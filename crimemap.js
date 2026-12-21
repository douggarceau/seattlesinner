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
const FEED='https://utility.arcgis.com/usrsvcs/servers/5dc6326b7a0149979ab447a57cda8d67/rest/services/secure/911IncidentResponses/MapServer/0/query?where=1%3D1&outFields=cadeventnum,ORIG_TIME_QUEUED,calltype,addressblock,beat&outSR=4326&f=json';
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
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>String(s||'').toLowerCase().replace(/(^|[\s/(\-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Nw|Ne|Sw|Se)\b/g,m=>m.toUpperCase());
const street=s=>cap(s).replace(/\bAv\b/g,'Ave').replace(/\bWy\b/g,'Way').replace(/\bBv\b/g,'Blvd').replace(/\bPkwy\b/g,'Parkway').replace(/\b(\d+) (?=(Ave|St|Pl|Dr|Ct|Ln|Way|Blvd)\b)/g,(m,n)=>{const k=n%100,j=n%10;return n+(k>10&&k<14?'th':j===1?'st':j===2?'nd':j===3?'rd':'th')+' '}).replace(/\bM L King Jr\b/,'Martin Luther King Jr');
const where=a=>{const m=/^(\d*)XX BLOCK OF (.+)$/i.exec(String(a||'').trim());return m?(m[1]?m[1]+'00':'First')+' block of '+street(m[2]):String(a||'').split('/').map(x=>street(x.trim())).filter(Boolean).join(' and ')};
const ago=t=>{const m=Math.max(1,Math.round((Date.now()-t)/6e4));return m<60?m+' min ago':Math.round(m/60)+(Math.round(m/60)===1?' hour ago':' hours ago')};
const clock=t=>new Date(t).toLocaleTimeString('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit'});

const S={hood:'',type:'crime'};
let root=null,calls=[],hoods=null,map=null,ready=false,pop=null,checked=0,failed=0,spot=-1,touched=0,started=false,still=false,lastOk=0;
try{still=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(_){}
const $=s=>root.querySelector(s);
const get=u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
function read(j){const seen=new Set(calls.map(c=>c.id)),first=!calls.length,out=[],ids=new Set();
 for(const f of j.features||[]){const a=f.attributes,g=f.geometry,p=plain(a.calltype),t=+a.ORIG_TIME_QUEUED;if(!p||!g||!(g.y>47&&g.y<48)||!(g.x<-122&&g.x>-123)||ids.has(a.cadeventnum)||Date.now()-t>25*HOUR||t>Date.now()+3e5)continue;ids.add(a.cadeventnum);
  out.push({id:String(a.cadeventnum),what:p[0],g:p[1],t,where:where(a.addressblock),beat:a.beat,x:g.x,y:g.y,hood:hoodAt(g.x,g.y)||BEAT[a.beat]||'',fresh:!first&&!seen.has(String(a.cadeventnum))})}
 return out.sort((a,b)=>b.t-a.t)}
async function load(){try{const j=await get(FEED);if(j.error)throw new Error(j.error.code);calls=read(j);failed=0;lastOk=Date.now()}catch(_){failed=1}checked=Date.now();paint()}
const pass=c=>(!S.hood||c.hood===S.hood)&&(S.type==='all'||(S.type==='crime'?c.g!=='o':c.g===S.type));
let shown=[];
function paint(){if(!root)return;shown=calls.filter(pass);
 const H=[...new Set(calls.map(c=>c.hood).filter(Boolean).concat(S.hood||[]))].sort(),sel=$('[data-f=hood]'),sig=H.join('|');
 if(sel.dataset.s!==sig){sel.dataset.s=sig;sel.innerHTML='<option value="">All of Seattle</option>'+H.map(h=>`<option value="${E(h)}"${h===S.hood?' selected':''}>${E(h)}</option>`).join('')}
 $('.lc-stat').innerHTML=failed&&!lastOk?'The city feed is not answering. Trying again.':lastOk?`<i class="lc-dot"></i>Live. Updated ${E(clock(lastOk))} Seattle time`:'Loading';
 const L=$('.lc-list'),top=L.scrollTop;
 L.innerHTML=shown.map(c=>`<button type="button" class="lc-row g-${c.g}${c.fresh?' new':''}" data-id="${E(c.id)}"><time>${E(ago(c.t))}</time><span><b>${E(c.what)}</b><span>${E(c.where)}${c.hood?', '+E(c.hood):''}</span></span></button>`).join('')||`<p class="empty">${lastOk?'No calls of this kind here in the past 24 hours.':failed?'The city feed is not answering. Trying again.':'Loading the latest calls.'}</p>`;
 L.scrollTop=top;draw();mark()}
const FC=f=>({type:'FeatureCollection',features:f}),pt=(c,p)=>({type:'Feature',geometry:{type:'Point',coordinates:c},properties:p||{}});
function draw(){if(!ready)return;const n=Date.now();map.getSource('c').setData(FC(shown.slice().reverse().map(c=>pt([c.x,c.y],{id:c.id,v:c.g==='v'?1:0,h:Math.min(24,(n-c.t)/HOUR)}))))}

/* ---- the list and the map point at the same call; it steps through the newest ones until someone touches it ---- */
function mark(){root.querySelectorAll('.lc-row.on').forEach(e=>e.classList.remove('on'));const c=shown[spot];if(!c)return;const e=root.querySelector(`.lc-row[data-id="${c.id}"]`);if(e)e.classList.add('on')}
function show(c){if(!map)return;if(pop)pop.remove();pop=new maplibregl.Popup({maxWidth:'210px',className:'lc-pop',offset:12,closeButton:false,focusAfterOpen:false,closeOnClick:false}).setLngLat([c.x,c.y]).setHTML(`<b>${E(c.what)}</b><span>${E(c.where)}</span><span>${E(ago(c.t))}</span>`).addTo(map)}
function step(){if(!ready||still||document.hidden||!root.isConnected||!shown.length)return;const idle=Date.now()-touched;if(touched&&idle<45e3)return;if(touched){touched=0;zoomHood()}spot=(spot+1)%Math.min(8,shown.length);show(shown[spot]);mark()}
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
 map.on('click',e=>{const f=map.queryRenderedFeatures([[e.point.x-8,e.point.y-8],[e.point.x+8,e.point.y+8]],{layers:['dot']});if(f.length)pickCall(f[f.length-1].properties.id)});
 map.on('mouseenter','dot',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','dot',()=>map.getCanvas().style.cursor='')}
function pulse(){let last=0;const f=ts=>{if(ts-last>50&&!document.hidden&&root.isConnected){last=ts;const p=(ts%2000)/2000;map.setPaintProperty('ring','circle-radius',6+p*20);map.setPaintProperty('ring','circle-stroke-opacity',(1-p)*.9)}requestAnimationFrame(f)};requestAnimationFrame(f)}
function near(){const m=$('.lc-msg'),say=t=>{m.textContent=t;m.hidden=!t};say('');if(!navigator.geolocation){say('This browser does not share its location.');return}
 navigator.geolocation.getCurrentPosition(p=>{const x=p.coords.longitude,y=p.coords.latitude,h=hoodAt(x,y);if(!h){say('Your location is outside Seattle.');return}S.hood=h;$('[data-f=hood]').dataset.s='';paint();touched=0;zoomHood();if(ready)map.getSource('me').setData(FC([pt([x,y])]))},()=>say('Location is turned off for this site in your browser.'),{maximumAge:6e4,timeout:1e4})}

function shell(){const d=document.createElement('section');d.id='livecalls';d.setAttribute('aria-labelledby','lcH');
 d.innerHTML=`<div class="lc-head"><h3 id="lcH">Live Police 911 Calls</h3><p class="lc-stat" role="status">Loading</p></div>
 <div class="lc-bar"><select data-f="hood" aria-label="Neighborhood"><option value="">All of Seattle</option></select>
 <select data-f="type" aria-label="Type of call"><option value="crime">All crime</option><option value="v">Violent crime</option><option value="t">Theft and burglary</option><option value="all">Every police call</option></select>
 <button type="button" data-a="me">Near Me</button></div><p class="lc-msg" role="status" hidden></p>
 <div class="lc-main"><div class="lc-map" aria-label="Map of police 911 calls in Seattle in the past 24 hours"><p class="empty">Loading the map.</p></div><div class="lc-list" tabindex="0" aria-label="Police 911 calls, newest first"></div></div>
 <p class="lc-key"><span><i class="kv"></i>Violent crime</span><span><i class="kt"></i>Other crime</span><span>Glowing: past hour. Small: earlier today.</span></p>
 <p class="lc-src">Source: <a href="https://www.seattle.gov/police/information-and-data/data/online-crime-maps" target="_blank" rel="noopener">Seattle Police 911 calls</a>, past 24 hours. The city adds new calls about every 10 minutes.</p>`;
 d.addEventListener('change',e=>{const f=e.target.dataset.f;if(!f)return;S[f]=e.target.value;spot=-1;touched=0;if(pop)pop.remove();$('.lc-list').scrollTop=0;paint();zoomHood()});
 d.addEventListener('click',e=>{const b=e.target.closest('[data-id],[data-a]');if(!b)return;b.dataset.id?pickCall(b.dataset.id,true):near()});
 return d}
/* Crime Watch is redrawn from time to time; the section moves into the new page instead of starting over. */
function mount(){const h=document.getElementById('crmapHost');if(!h)return;if(!root)root=shell();if(root.parentNode!==h){h.appendChild(root);if(map)setTimeout(()=>map.resize(),30)}
 if(started)return;started=true;load();
 build().catch(()=>{$('.lc-map').innerHTML='<p class="empty">The map cannot be drawn in this browser. The list has every call.</p>'});
 setInterval(()=>{if(!document.hidden&&root.isConnected)load()},6e4);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&root.isConnected&&Date.now()-checked>5e4)load()})}
window.CRMAP={mount,_t:{plain,where,S,get calls(){return calls},get shown(){return shown},get map(){return map}}};
mount();
})();

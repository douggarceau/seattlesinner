"""Writes data/list-photos.json: licensed photos of venues, places and artists for the lists (mag-photos.js). Run from the repository root after adding a line to R: python3 tools/list_photos.py"""
import json,hashlib,urllib.parse as u,re,unicodedata
JM='Joe Mabel';S3='CC BY-SA 3.0';S4='CC BY-SA 4.0'
# file, w, h, credit, license, alt, venue keys (start of the venue name), explore names (exact)
R=[
('Crocodile Cafe (cropped).jpg',2592,JM,S3,'The Crocodile on Second Avenue, its home before the move to First Avenue.',['the crocodile','crocodile'],['The Crocodile']),
('Seattle - Neumos 01.jpg',4288,JM,S3,'Neumos on Capitol Hill.',['neumos'],[]),
('Seattle - Moore Theatre and Hotel 2025.jpg',6000,JM,S4,'The Moore Theatre in Belltown.',['moore theatre','the moore'],[]),
('Paramount Theater in Seattle showing Wicked.jpg',2566,'Dllu',S4,'The Paramount Theatre in downtown Seattle.',['paramount theatre'],[]),
('Neptune Theater during SIFF.jpg',2592,JM,S3,'The Neptune Theatre in the University District.',['neptune theatre'],[]),
('Seattle - Showbox marquee 01.jpg',1674,JM,S3,'The Showbox marquee on First Avenue.',['the showbox','showbox at'],['Showbox']),
('Climate Pledge Arena N.jpg',4000,'Sea Cow',S4,'Climate Pledge Arena at Seattle Center.',['climate pledge arena'],[]),
('Tacoma Dome from Pacific Avenue overpass (2024).jpg',3452,'SounderBruce',S4,'The Tacoma Dome.',['tacoma dome'],[]),
('Northwest Film Forum 02.jpg',4288,JM,S3,'Northwest Film Forum on Capitol Hill.',['northwest film forum'],[]),
('Seattle Asian Art Museum.jpg',3123,'Rootology',S3,'The Seattle Asian Art Museum in Volunteer Park.',['seattle asian art museum'],['Seattle Asian Art Museum']),
('Seattle Art Museum 03.jpg',2448,'Rootology',S3,'The Seattle Art Museum downtown.',['seattle art museum'],['Seattle Art Museum (SAM)']),
('Seattle Library 01.jpg',5424,'Ɱ',S4,'The Seattle Central Library.',['seattle central library','seattle public library central'],[]),
('Elliott Bay Books (Capitol Hill) interior 01.jpg',4288,JM,S3,'Inside Elliott Bay Book Company on Capitol Hill.',['elliott bay book'],[]),
('Seattle - East Kong Yick Building 01.jpg',3264,JM,S3,'The East Kong Yick Building, home of the Wing Luke Museum.',['wing luke museum'],['Wing Luke Museum']),
('WA State Hist Museum 04.jpg',1944,JM,S3,'The Washington State History Museum in Tacoma.',['washington state history museum'],[]),
('Pike Place Market Seattle.jpg',4113,'Daniel Schwen',S4,'Pike Place Market.',['pike place market'],['Pike Place Market']),
('Seattle - Sorrento Hotel 04A.jpg',2592,JM,S3,'The Hotel Sorrento on First Hill.',['hotel sorrento'],[]),
('Gene Coulon Beach Sunset.jpg',4032,'Maddiewsu',S4,'Gene Coulon Memorial Beach Park in Renton.',['gene coulon'],[]),
('Cornish Kerry Hall 01.jpg',2592,JM,S3,'Kerry Hall on Capitol Hill.',['kerry hall'],[]),
('Seattle - Phinney Neighborhood Center (John B. Allen School) 01.jpg',4288,JM,S4,'The Phinney Center in the former John B. Allen School.',['phinney center'],[]),
('Seattle - Sea Monster Lounge 01.jpg',4288,JM,'CC BY 4.0','The Sea Monster Lounge in Wallingford.',['sea monster lounge'],[]),
('Hotel Murano, Tacoma - 2017.jpg',3122,'SounderBruce',S4,'The Hotel Murano in Tacoma.',['hotel murano'],[]),
('Seattle Langston 03.jpg',2592,JM,S3,'The Langston Hughes Performing Arts Institute.',['langston hughes performing'],[]),
('JamesAGarfield HS 2.jpg',2118,'WAvegetarian','CC BY-SA 2.5','Garfield High School in the Central District.',['garfield high school'],[]),
('King Street Station headhouse and platform from nearby garage, June 2025 - 02.jpg',3214,'SounderBruce',S4,'King Street Station.',['arts at king street'],[]),
('The Tacoma Art Museum, Tacoma, Washington.jpg',3917,'Richard N Horne','CC BY 4.0','The Tacoma Art Museum.',['tacoma art museum'],[]),
('Tacoma, WA - Elks Temple 05.jpg',4288,JM,'CC BY 3.0','The Elks Temple in Tacoma, home of the Spanish Ballroom.',['spanish ballroom'],[]),
('Remlinger Farms entrance, from Snoqualmie valley trail.jpg',3264,'ragesoss',S3,'The entrance to Remlinger Farms in Carnation.',['remlinger farms'],[]),
('Washington hall exterior1.JPG',3640,'Marginalmonkeys',S4,'Washington Hall in the Central District.',['washington hall'],['Washington Hall']),
('Hing Hay Park 01.jpg',2592,JM,S3,'Hing Hay Park in the Chinatown-International District.',['hing hay park'],[]),
('Seattle - The Pink Door 01.jpg',3264,JM,S3,'The Pink Door in Post Alley.',['the pink door'],['The Pink Door']),
('2026 Evergreen State Fair concourse and Ferris wheel.jpg',3578,'SounderBruce',S4,'The Evergreen State Fairgrounds in Monroe during the 2026 fair.',['evergreen state fairgrounds'],[]),
('Seattle (WA, USA), Seattle Center Armory -- 2022 -- 1568.jpg',5845,'Dietmar Rabich',S4,'The Seattle Center Armory.',['seattle center armory','center theatre seattle center armory'],[]),
('Frye Museum winter.jpg',2592,JM,S3,'The Frye Art Museum on First Hill.',['frye art museum'],['Frye Art Museum']),
('Olympic Sculpture Park from Space Needle - Seattle.JPG',3152,'M.O. Stevens',S3,'The Olympic Sculpture Park from the Space Needle.',['olympic sculpture park'],['Olympic Sculpture Park']),
('Nordic Museum Seattle.jpg',4032,'ECTran71',S4,'The National Nordic Museum in Ballard.',['national nordic museum'],['National Nordic Museum']),
('MOHAI Armory building at Lake Union Park west side high quality.jpg',7362,'Dllu',S4,'The Museum of History & Industry at Lake Union Park.',['mohai'],['Museum of History & Industry (MOHAI)']),
('Lake Washington ship canal, Hiram M. Chittenden Locks, 1995.jpg',1500,'US Army Corps of Engineers','Public domain','The Hiram M. Chittenden Locks in 1995.',['hiram m chittenden locks'],['Hiram M. Chittenden Locks (Ballard Locks)','Ballard']),
('West Seattle Statue of Liberty 02.jpg',3264,JM,S3,'The Statue of Liberty replica at Alki Beach.',[],['Alki Beach Park']),
('Golden Gardens 06.jpg',2592,JM,S3,'Golden Gardens Park.',[],['Golden Gardens Park']),
('Lincoln Park Seattle 1.jpg',2592,JM,S3,'Lincoln Park in West Seattle.',[],['Lincoln Park']),
('Carkeek Park-1.jpg',800,'Shakespeare (English Wikipedia)',S3,'Carkeek Park.',[],['Carkeek Park','Carkeek Park Pipers Creek Trail']),
('Magnuson Park-2.jpg',800,'Shakespeare (English Wikipedia)',S3,'Magnuson Park.',[],['Magnuson Park']),
('Seattle (WA, USA), Pier 62 -- 2022 -- 1800.jpg',6720,'Dietmar Rabich',S4,'Pier 62 on the Seattle waterfront.',[],['Pier 62 Waterfront Park']),
('West Point Light, May 2011.jpg',3008,'Cody Logan',S4,'West Point Lighthouse at Discovery Park.',[],['Discovery Park','Discovery Park Loop and North Beach Trail','West Point Lighthouse']),
('Aerial view of Seward Park, Seattle.jpg',1312,'Dcoetzee','Public domain','Seward Park from the air.',[],['Seward Park','Seward Park Sqebeqsed Trail']),
('WoodlandPark-1.jpg',645,'Shakespeare (English Wikipedia)',S3,'Woodland Park and Green Lake.',[],['Green Lake Park','Woodland Park','Green Lake Loop']),
('Aerial Gas Works Park September 2011.jpg',3275,'Liesl Matthies',S3,'Gas Works Park from the air.',[],['Gas Works Park','Gas Works Park Hill']),
('UWArboretumwetlands.JPG',2106,'Waqcku','Public domain','The wetlands at the Washington Park Arboretum.',[],['Washington Park Arboretum','Washington Park Arboretum Trails']),
('Kerry Park on a nice evening, 2014-10-19.jpg',5196,'Sage Ross','CC BY-SA 2.0','Kerry Park on Queen Anne Hill.',[],['Kerry Park']),
('Aerial South Lake Union Park May 2012.JPG',4752,'Liesl Matthies',S3,'Lake Union Park from the air.',[],['Lake Union Park']),
('Seattle - Kobe Terrace Park.jpg',4288,JM,S4,'Kobe Terrace Park.',[],['Kobe Terrace Park']),
('Volunteer Park Conservatory.jpg',3264,'Rootology',S3,'The Volunteer Park Conservatory.',[],['Volunteer Park','Volunteer Park Conservatory']),
('Burke-Gilman-Cat-3462.jpg',2048,'Vladimir Menkov',S3,'The Burke-Gilman Trail.',[],['Burke-Gilman Trail']),
('Space Needle 2011-07-04.jpg',2096,'Jordon Kalilich','Public domain','The Space Needle.',[],['Space Needle']),
('Columbia Center from Smith Tower (2026).jpg',2254,'SounderBruce',S4,'Columbia Center, home of the Sky View Observatory.',[],['Sky View Observatory']),
('Burke Museum of Natural History and Culture in Seattle, Washington.jpg',4714,'Richard N Horne',S4,'The Burke Museum.',[],['Burke Museum of Natural History and Culture']),
('Pioneer Square from Columbia Center.jpg',4002,'Toohool',S4,'Pioneer Square from Columbia Center.',['pioneer square','multiple pioneer square'],['Pioneer Square']),
('Seattle - NAAM 02.jpg',2592,JM,S3,'The Northwest African American Museum.',[],['Northwest African American Museum']),
('Seattle - NAAM 01.jpg',2592,JM,S3,'The Northwest African American Museum, next to Jimi Hendrix Park.',[],['Jimi Hendrix Park']),
('Seattle Japanese garden 2011 05.jpg',4288,'frted','CC BY-SA 2.0','The Seattle Japanese Garden.',[],['Seattle Japanese Garden']),
('Pacific Science Center 01.jpg',5461,'Ɱ',S4,'The Pacific Science Center.',[],['Pacific Science Center']),
('Seattle Aquarium exterior, May 2018.jpg',3336,'Cody Logan',S4,'The Seattle Aquarium.',[],['Seattle Aquarium']),
('Woodland Park Zoo Entrance.JPG',4000,'The Ninjaneer',S3,'The entrance to Woodland Park Zoo.',[],['Woodland Park Zoo']),
('Seattle - International Fountain & Space Needle.jpg',2448,JM,S3,'The International Fountain at Seattle Center.',['seattle center','mural amphitheatre'],['Artists at Play and International Fountain']),
('Seattle Great Wheel ferris wheel seen from Argosy cruise.jpg',2272,'Ron Clausen',S4,'The Seattle Great Wheel from an Argosy cruise.',[],['Seattle Great Wheel and Miners Landing','Argosy Cruises']),
('Seattle - Curiosity Shop 03.jpg',2592,JM,S3,'Ye Olde Curiosity Shop on the waterfront.',[],['Ye Olde Curiosity Shop']),
('Kraken Community Iceplex east entrance, Sept. 2021.jpg',4912,'SounderBruce',S4,'The Kraken Community Iceplex.',[],['Kraken Community Iceplex']),
('MV Tacoma at Colman Dock, 2024.jpg',3944,'SounderBruce',S4,'A Washington State ferry at Colman Dock.',[],['Washington State Ferries: Seattle to Bainbridge Island','Washington State Ferries: Seattle to Bremerton','Washington State Ferries']),
('Seattle - Center for Wooden Boats 06.jpg',2592,JM,S3,'The Center for Wooden Boats.',[],['The Center for Wooden Boats']),
('Gum wall, Seattle, Washington, Estados Unidos, 2017-09-02, DD 19-21 HDR.jpg',7815,'Diego Delso',S4,'The gum wall in Post Alley.',[],['Post Alley Gum Wall']),
("Beecher's Handmade Cheese, Pike Place, Seattle (2014).JPG",4000,'Another Believer',S3,'Beecher’s Handmade Cheese at Pike Place.',[],["Beecher's Handmade Cheese"]),
('Seattle, April 2024 - 27.jpg',1886,'Another Believer',S4,'Frankie & Jo’s in Seattle.',[],["Frankie & Jo's"]),
('Seattle in October 2022 - 052 (cropped).jpg',2666,'Another Believer',S4,'Molly Moon’s in Seattle.',[],["Molly Moon's Homemade Ice Cream"]),
('Front entrance to Canlis Restaurant, Seattle, Washington, 2012.jpg',600,'Brian Canlis','Public domain','The front entrance to Canlis.',[],['Canlis']),
('Seattle, WA (2022) - 144.jpg',4032,'Another Believer',S4,'Spinasse on Capitol Hill.',[],['Spinasse']),
('Le Pichet, Seattle (2023) - 1.jpg',3024,'Another Believer',S4,'Le Pichet on First Avenue.',[],['Le Pichet']),
('Ivars.jpg',600,'Enoch Lai','Public domain','Ivar’s in Seattle.',[],["Ivar's Acres of Clams"]),
('Seattle - WA - June 2023 - 05.jpg',4032,'Another Believer',S4,'Ooink in Seattle.',[],['Ooink']),
('Seattle (WA, USA), Museum of Pop Culture, Fassade -- 2022 -- 1588.jpg',6720,'Dietmar Rabich',S4,'The Museum of Pop Culture at Seattle Center.',['museum of pop culture'],['Museum of Pop Culture (MoPOP)']),
('Seattle - Fremont Cut from Eliza Ferry Leary House 01.jpg',4288,JM,S3,'The Fremont Cut.',[],['Fremont and Wallingford','Ship Canal Trail']),
('Capitol Hill as seen from 9th and Pine looking east towards Bellevue, WA.jpg',7362,'Dllu',S4,'Capitol Hill from Ninth and Pine.',[],['Capitol Hill']),
('Apartment building in Belltown with cruise ship in background - Seattle.jpg',2755,'M.O. Stevens',S3,'Belltown.',[],['Belltown']),
('Seattle - Chinatown gate 04.jpg',2592,JM,S3,'The gate to the Chinatown-International District.',[],['Chinatown-International District']),
('University District Seattle, May 2024.jpg',1920,'Spicypepper999','CC0','The University District.',[],['University District']),
('Seattle Georgetown 01.jpg',2592,JM,S3,'Georgetown.',[],['Georgetown and SoDo']),
('Rainier Valley Cultural Center.jpg',2592,JM,S3,'The Rainier Arts Center in Columbia City.',[],['Columbia City and Rainier Valley']),
('CAMP Firehouse 07.jpg',2592,JM,S3,'The old firehouse in the Central District.',[],['Central District']),
('QueenAnneHillFromFerry2.jpg',3000,'OrcasEatSharks',S4,'Queen Anne Hill from a ferry.',[],['Queen Anne']),
('Link Light Rail Line 1 Siemens S700 Mount Baker Station (52232826261).jpg',3750,'Han Zheng','CC BY-SA 2.0','Link light rail at Mount Baker Station.',[],['Link Light Rail','SEA Airport Transit']),
('Seattle RapidRide E Line NFI XDE60 3rd Ave @ Union St (52229747799).jpg',4046,'Han Zheng','CC BY-SA 2.0','A King County Metro bus on Third Avenue.',[],['King County Metro Buses']),
('Seattle monorail01 2008-02-25.jpg',2535,'Klaus with K',S3,'The Seattle Center Monorail.',[],['Seattle Center Monorail']),
('Seattle Streetcar 301 leaving Pacific Place Station.jpg',1278,'Steve Morgan',S3,'The South Lake Union Streetcar.',[],['South Lake Union Streetcar']),
('First Hill Streetcar 401 on Broadway at Terrace Street.jpg',4540,'SounderBruce',S4,'The First Hill Streetcar.',[],['First Hill Streetcar']),
]
def norm(s):
    s=unicodedata.normalize('NFD',s);s=''.join(c for c in s if not unicodedata.combining(c)).lower().replace('&',' and ')
    s=re.sub("[’'`]",'',s);return re.sub('[^a-z0-9]+',' ',s).strip()
def urls(f,w):
    n=f.replace(' ','_');h=hashlib.md5(n.encode()).hexdigest();q=u.quote(n,safe="(),!*:@-_.'");q=q.replace(',','%2C')
    b='https://upload.wikimedia.org/wikipedia/commons/';o=f'{b}{h[0]}/{h[:2]}/{q}';t=lambda k:f'{b}thumb/{h[0]}/{h[:2]}/{q}/{k}px-{q}' if w>k else o
    return t(960),t(330),'https://commons.wikimedia.org/wiki/File:'+q
P=[]
L=open('index.html').read();i=L.index('const STORIES=')+14;A,_=json.JSONDecoder().raw_decode(L[i:]);A+=json.load(open('data/archive.json'))
B={x['slug']:x for x in A}
for f,w,c,l,a,v,x in R:
    s,t,p=urls(f,w);P.append(dict(v=[norm(k) for k in v],x=[norm(k) for k in x],src=s,thumb=t,page=p,credit=c,license=l,alt=a))
# places whose licensed photo already ran with a story
def th(s,k):
    m=re.match(r'(https://upload\.wikimedia\.org/wikipedia/commons/)(\w/\w\w)/([^/]+)$',s)
    if m:return f'{m[1]}thumb/{m[2]}/{m[3]}/{k}px-{m[3]}'
    m=re.match(r'(https://(?:upload|thumb)\.wikimedia\.org/wikipedia/commons/thumb/\w/\w\w/[^/]+/)(\d+)px-(.+)$',s)
    return f'{m[1]}{k}px-{m[3]}' if m and int(m[2])>k else s
for slug,v,x,c,a in [
 ('jazz-alley-temptations-four-night-farewell-booking',["Dimitriou's Jazz Alley",'Jazz Alley'],["Dimitriou's Jazz Alley"],JM,'Dimitriou’s Jazz Alley on Sixth Avenue in 2018.'),
 ('michael-brockman-ellington-sacred-music-december-27-2026',['Town Hall Seattle'],[],JM,'Town Hall Seattle on First Hill in 2009.'),
 ('college-radio-seattle-ep-release-central-saloon-december-2026',['Central Saloon'],[],'Seattle Municipal Archives','The Central Tavern, now the Central Saloon, in the 1970s.'),
 ('seattle-repertory-jazz-orchestra-2027-season-recording',['Benaroya Hall','Nordstrom Recital Hall'],[],'Andrew A Smith','Benaroya Hall downtown in 2009.'),
 ('clinton-fearon-boogie-brown-kings-hall-january-2027',['Kings Hall','El Sid'],[],JM,'1611 Everett Avenue in Everett, now APEX Everett, in 2008.'),
 ('easy-street-bowie-80-january-8-2027',['Easy Street Records'],['Easy Street Records'],JM,'Inside Easy Street Records in West Seattle in 2007.'),
 ('lucha-luna-homecoming-vinyl-release-december-18-2026',['Baba Yaga'],[],JM,'Baba Yaga’s building in Pioneer Square in 2018.'),
 ('sonic-guild-seattle-2026-grants',['The Triple Door'],[],JM,'The Mann Building, home of The Triple Door, in 2008.'),
 ('vera-project-home-team-anniversary-nights',['The Vera Project','Vera Project'],['The Vera Project'],JM,'The main stage at The Vera Project in 2007.'),
 ('conor-byrne-pub-ballard-member-vote',['Conor Byrne'],[],JM,'Conor Byrne Pub on Ballard Avenue in 2007.'),
 ('roy-keller-christmas-miroycle-west-side-baby-2026',['Kenyon Hall'],[],JM,'Kenyon Hall in West Seattle in 2015.'),
 ('mecca-cafe-hold-fast-toy-drive-dec-2026',['Mecca Cafe'],[],JM,'Mecca Cafe on Queen Anne Avenue in 2018.')]:
    p=B[slug]['photo'];P.append(dict(v=[norm(k) for k in v],x=[norm(k) for k in x],src=th(p['src'],960),thumb=th(p['src'],330),page=p['page'],credit=c,license=p['license'],alt=a))
bank=json.load(open('data/photo-bank.json'))['photos'];Q=[];seen=set()
def band(n,p):
    k=norm(n)
    if k in seen:return
    seen.add(k);Q.append(dict(n=k,src=th(p['src'],960),thumb=th(p['src'],330),page=p['page'],credit=p['credit'].split(' · ')[0].split(' (20')[0],license=p['license'],alt=p['alt']))
for b in bank:
    n=re.sub(r'\s*\(.*\)','',b['band'])
    band(n,b['photo'])
    if n=='Andy Coe':band('McTuff',b['photo'])
    if 'Thayil' in n:pass
for n,s in [('SYML','syml-how-did-you-save-me-video-december-23'),('Warren Dunes','warren-dunes-new-music-2027-julia-massey-new-years-eve'),('The Drowns','the-drowns-january-30-seattle-lineup'),('Mark Lanegan','mark-lanegan-paramount-two-night-tribute-january-2027'),('The Black Tones','black-tones-eva-walker-diamond-ruby-night'),('Sera Cahoone','sera-cahoone-dean-johnson-problem-with-it'),('Pedro the Lion','pedro-the-lion-neumos-2026-12-12'),('Joanne Shaw Taylor','kitsap-rock-blues-festival-bremerton-2027'),('Earthless','earthless-rain-city-doom-fest-2026-12-18'),('Yob','yob-rain-city-doom-fest-2026-12-19'),('Wayne Horvitz','royal-room-fifteenth-anniversary-columbia-city'),('JD McPherson','jd-mcpherson-socks-christmas-tour-2026-12-16'),('Swervedriver','swervedriver-neumos-2026-12-16'),('Save Ferris','save-ferris-georgetown-orbits-skalidays-2026-12-12')]:
    band(n,B[s]['photo'])
out={'about':'Licensed photos of venues, places and artists for the Calendar, Music, Explore and search lists (mag-photos.js). v: start of the venue name on the calendar. x: exact name in data/visit.json. n: artist name. Only a photo of that exact venue, place or artist, with its credit and license.','places':P,'artists':Q}
json.dump(out,open('data/list-photos.json','w'),ensure_ascii=False,indent=0)
cal=[e for e in json.load(open('data/cal.json'))['events'] if e['date']>='2026-12-30']
TR=re.compile(r'tribute|cover|music of|songs of|celebrat|screening|film|night of|vs',re.I)
hit=0
from collections import Counter
C=Counter()
for e in cal:
    a=' '+norm(e['artists'])+' ';m=[b['n'] for b in Q if ' '+b['n']+' ' in a]
    if m:print('ARTIST',e['artists'],'->',m,e['venue'],'EXCLUDED' if TR.search(e['artists']) else '')
    v=norm(e['venue']);p=[x for x in P if any((v+' ').startswith(k+' ') for k in x['v'])]
    if m or p:hit+=1
    else:C[e['venue']]+=1
print(len(cal),hit);print(C.most_common(25))
V=json.load(open('data/visit.json'));t=h=0;miss=[]
for s in V['sections']:
    for it in s['items']:
        t+=1
        if any(norm(it['name']) in x['x'] for x in P):h+=1
        else:miss.append(it['name'])
print(t,h);allx={k for x in P for k in x['x']};names={norm(it['name']) for s in V['sections'] for it in s['items']};print('bad keys',allx-names)
print(len(P),len(Q))

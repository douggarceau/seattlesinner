#!/usr/bin/env python3
"""Build research/band-activity.json from setlist.fm scrapes in research/scrapes/.

One row per band from every show in the scrape: show nights, rooms, room type, rooms, dates, local flag and
why. Past shows are never stories; this index only ranks which bands to check
first for upcoming dates. Re-run whenever a new setlist scrape is added.
"""
import csv, glob, json, re, os, datetime, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'research', 'band-activity.json')

# Rooms the site covers (names as setlist.fm prints them). Big rooms are kept
# because local bands open there; arenas and theaters are left out.
ROOMS = {
    "Slim's Last Chance": 'Georgetown', 'El Corazón': 'Eastlake', 'Funhouse': 'Eastlake',
    'Sunset Tavern': 'Ballard', 'Tractor Tavern': 'Ballard', 'The Central Tavern': 'Pioneer Square',
    'Central Saloon': 'Pioneer Square', 'Black Lodge': 'Sodo', 'Clock-Out Lounge': 'Beacon Hill',
    'Substation': 'Ballard', 'Skylark Cafe & Club': 'West Seattle', 'The Crocodile': 'Belltown',
    'The Vera Project': 'Seattle Center', 'Blue Moon Tavern': 'U District', 'Add-a-Ball': 'Fremont',
    'Nectar Lounge': 'Fremont', 'Hidden Hall': 'Fremont', 'Barboza': 'Capitol Hill',
    'Chop Suey': 'Capitol Hill', 'Neumos': 'Capitol Hill', 'Belltown Yacht Club': 'Belltown',
    'Baba Yaga': 'Pioneer Square', 'Showbox': 'Downtown', 'The Showbox SoDo': 'Sodo',
    'Real Art Tacoma': 'Tacoma', 'The Valley': 'Tacoma', 'Airport Tavern Music Hall': 'Tacoma',
    'Jazzbones': 'Tacoma', 'Lucky Dime': 'Everett', 'Cryptatropa': 'Olympia', "McCoy's Tavern": 'Olympia',
}
BIG = {'Showbox', 'The Showbox SoDo', 'Neumos', 'The Crocodile', 'El Corazón'}
LOCAL_RX = re.compile(r'\b(Seattle|Washington|Tacoma|Olympia|Everett|Bellingham|PNW|Pacific Northwest|Kent|Renton|Bremerton)\b', re.I)
AWAY_RX = re.compile(r'\b(Portland|Oregon|Vancouver|California|New York|Canadian|British|Irish|Belgian|UK|Texas|Chicago|Los Angeles)\b', re.I)
SKIP_RX = re.compile(r'\b(DJ|comedian|comedy|rapper|hip.?hop|jazz|R&B|soul|synthpop|darkwave|electro|EDM|house|techno|country|folk|singer-songwriter|piano)\b', re.I)


def main():
    network = {b['name'] for b in json.load(open(os.path.join(ROOT, 'data', 'network.json')))['bands']}
    kexp = {x['artist'] for x in json.load(open(os.path.join(ROOT, 'data', 'kexp_sonic_reducer.json')))['local'] if isinstance(x, dict)}
    survey = {a['name']: a for a in json.load(open(os.path.join(ROOT, 'data', 'venue_survey.json')))['acts']}

    bands = {}
    files = sorted(glob.glob(os.path.join(ROOT, 'research', 'scrapes', '*', 'setlistfm-*.csv')))
    for f in files:
        for r in csv.DictReader(open(f, encoding='utf-8-sig')):
            room = r['venue/name']
            name = r['artist/name'].strip()
            d = datetime.datetime.strptime(r['eventDate'], '%d-%m-%Y').date().isoformat()
            b = bands.setdefault(name, {
                'band': name, 'tag': r['artist/disambiguation'] or '', 'setlistfm': r['artist/url'],
                'nights': set(), 'rooms': collections.Counter(), 'shows': []})
            if (room, d) in b['nights']:
                continue
            b['nights'].add((room, d))
            b['rooms'][room] += 1
            b['shows'].append({'date': d, 'room': room, 'town': ROOMS.get(room) or r['venue/city/name'], 'setlist': r['url']})

    out = []
    for name, b in bands.items():
        tag = b['tag']
        if name in network:
            local, why = True, 'data/network.json'
        elif name in kexp:
            local, why = True, 'KEXP Sonic Reducer local list'
        elif AWAY_RX.search(tag):
            local, why = False, 'tag: ' + tag
        elif LOCAL_RX.search(tag):
            local, why = True, 'tag: ' + tag
        else:
            local, why = None, 'hometown unconfirmed'
        genre_skip = bool(SKIP_RX.search(tag)) and name not in network and name not in kexp
        small = [r for r in b['rooms'] if r in ROOMS and r not in BIG]
        club = [r for r in b['rooms'] if r in ROOMS]
        out.append({
            'band': name, 'local': local, 'local_reason': why, 'off_beat': genre_skip, 'tag': tag,
            'nights': len(b['nights']), 'small_room_nights': sum(b['rooms'][r] for r in small),
            'club_nights': sum(b['rooms'][r] for r in club),
            'room_type': 'club' if club else ('arena or theater' if any(x in r for r in b['rooms'] for x in ('Arena','Theatre','Theater','Paramount','Moore','Tacoma Dome','Climate')) else 'other'),
            'rooms': dict(b['rooms'].most_common()),
            'first': min(s['date'] for s in b['shows']), 'last': max(s['date'] for s in b['shows']),
            'in_network': name in network, 'in_kexp_local': name in kexp,
            'survey_rank': survey.get(name, {}).get('rank'),
            'setlistfm': b['setlistfm'],
            'shows': sorted(b['shows'], key=lambda s: s['date']),
        })
    out.sort(key=lambda x: (-(x['local'] is True), -x['small_room_nights'], -x['club_nights'], -x['nights'], x['band'].lower()))

    dates = [s['date'] for x in out for s in x['shows']]
    doc = {
        'asof': datetime.date.today().isoformat(),
        'purpose': 'Ranking of which bands to check first for upcoming dates. Past shows are not stories.',
        'source_files': [os.path.relpath(f, ROOT) for f in files],
        'window': {'first': min(dates), 'last': max(dates)} if dates else None,
        'counts': {
            'bands': len(out),
            'club_room_bands': sum(1 for x in out if x['room_type'] == 'club'),
            'local_confirmed': sum(1 for x in out if x['local'] is True),
            'local_unconfirmed': sum(1 for x in out if x['local'] is None),
            'not_local': sum(1 for x in out if x['local'] is False),
            'off_beat_tagged': sum(1 for x in out if x['off_beat']),
        },
        'check_first': [x['band'] for x in out if x['local'] and not x['off_beat'] and x['club_nights']][:40],
        'bands': out,
    }
    json.dump(doc, open(OUT, 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(doc['counts']), '->', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()

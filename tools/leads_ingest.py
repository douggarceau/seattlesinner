#!/usr/bin/env python3
"""Normalize scraped lead files in research/scrapes/ into research/leads.json.

One record per URL or Instagram handle, deduplicated across every scrape, with a
category from the 68-category matrix, a status and a reason. Statuses set by
hand (verified, rejected, awaiting_photo, published) survive re-runs; only
unverified records are rebuilt. Phone-number and email contact strings are not
stored.
"""
import csv, glob, json, os, re, hashlib, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'research', 'leads.json')
KEEP = {'verified', 'rejected', 'awaiting_photo', 'published', 'check'}

FILE_CATS = {'11A': [2], '11B': [1], '11C': [24], '11D': [18], 'models': [2], 'photographers': [1], 'makeup': [24], 'burlesque': [18]}
KW_CATS = [
    (r'burlesque|cabaret', 18), (r'costume', 25), (r'tattoo|ink\b', 23), (r'makeup|mua\b|hair', 24),
    (r'photograph|photo\b|shots?\b', 1), (r'\bmodel', 2), (r'rockabilly clothing|vintage|pinup fashion', 17),
    (r'goth collective|collective', 20), (r'band|musician|metal|punk', 3), (r'venue|saloon|bar\b', 67),
]
REJECT = [
    (r'pride|lgbt|queer|\bgay\b|\bdrag\b', 'site rule: nothing LGBT-related'),
    (r'yelp\.com|TOP 10 BEST|Best .* near|Find & Compare|for Hire in', 'aggregator or listicle, not a person'),
    (r'fandom\.com|wikipedia\.org|seattlemag\.com/burlesque/', 'archive or wiki page, not a current source'),
    (r'gettyimages|istockphoto|shutterstock', 'stock-photo site'),
    (r'modelmayhem\.com/browse/|^Models in ', 'directory browse page, not a person'),
    (r'model call|looking for (some )?models|dm (me|for)|claim your spot|no experience needed|open call', 'recruitment post'),
    (r'Portland|Vancouver|\bAZ\b|arizona|azrockabilly|riverscene', 'outside the 50-mile Seattle hub'),
    (r'wa\.me/|tel:|mailto:|@[a-z0-9.-]+\.(org|com)', 'contact string, not a source page'),
]
LOW = re.compile(r'bridal|wedding|destination|luxury|boudoir', re.I)
ALT = re.compile(r'goth|pinup|pin-up|rockabilly|punk|alt\b|alternative|tattoo|burlesque|concert|rock', re.I)


def norm_url(u):
    u = (u or '').strip()
    if not u or u.upper() == 'N/A':
        return ''
    u = re.sub(r'^http://', 'https://', u)
    u = re.sub(r'^https://(www|m|labs|app|beta|detour)\.', 'https://', u)
    return u.rstrip('/').split('?')[0]


def handle(u):
    m = re.match(r'https://instagram\.com/([^/]+)', u)
    return m.group(1).lower() if m else ''


def main():
    old = {}
    if os.path.exists(OUT):
        for r in json.load(open(OUT))['leads']:
            old[r['id']] = r
    leads = {}

    def add(name, url, site, cats, src, query='', ig=''):
        url = norm_url(url); site = norm_url(site); ig = norm_url(ig)
        key = handle(ig) or handle(url) or url or site
        if not key:
            return
        lid = hashlib.sha1(key.encode()).hexdigest()[:10]
        blob = ' '.join([name, url, site, ig, query])
        rec = leads.get(lid) or {
            'id': lid, 'name': name.strip(), 'category_ids': [], 'instagram': ig or (url if handle(url) else ''),
            'url': url if not handle(url) else '', 'site': site, 'status': 'unverified', 'reason': '',
            'priority': 'normal', 'sources': [], 'queries': [], 'hook': '', 'photo': '', 'first_seen': datetime.date.today().isoformat(),
        }
        for c in cats:
            if c not in rec['category_ids']:
                rec['category_ids'].append(c)
        if src not in rec['sources']:
            rec['sources'].append(src)
        if query and query not in rec['queries']:
            rec['queries'].append(query)
        if not rec['site'] and site:
            rec['site'] = site
        if rec['status'] == 'unverified':
            for rx, why in REJECT:
                if re.search(rx, blob, re.I):
                    rec['status'], rec['reason'] = 'rejected', why
                    break
            else:
                if LOW.search(blob) and not ALT.search(blob):
                    rec['priority'], rec['reason'] = 'low', 'no pinup, goth, rockabilly or concert signal; bridal or general work'
                if 'modelmayhem.com' in (url + site):
                    rec['reason'] = 'profile page only; identity, age and photo permission unconfirmed'
        if rec['status'] == 'rejected' and re.search(r'wa\.me/|tel:|mailto:', rec.get('site', '')):
            rec['site'] = ''
        if re.search(r'@[a-z0-9.-]+\.(org|com)', rec['name'], re.I):
            rec['name'] = '(name withheld: scraped as an email address)'
        leads[lid] = rec

    for f in sorted(glob.glob(os.path.join(ROOT, 'research', 'scrapes', '*', '*.csv'))):
        base = os.path.basename(f)
        if base.startswith('setlistfm'):
            continue
        src = os.path.relpath(f, ROOT)
        rows = list(csv.DictReader(open(f, encoding='utf-8-sig')))
        if not rows:
            continue
        cols = list(rows[0].keys())
        if 'Instagram URL' in cols:
            tag = next((k for k in FILE_CATS if k in base), None)
            for r in rows:
                name = r.get('Professional name', '')
                cats = list(FILE_CATS.get(tag, []))
                blob = name + ' ' + r.get('Reported category', '')
                for rx, c in KW_CATS:
                    if re.search(rx, blob, re.I) and c not in cats:
                        cats.append(c)
                add(name, '', r.get('Portfolio or website', ''), cats or [20], src, '', r['Instagram URL'])
        elif 'Original source URL' in cols:
            for r in rows:
                q = r.get('Discovery query', '')
                cats = []
                for rx, c in KW_CATS:
                    if re.search(rx, q + ' ' + r['Public source title'], re.I):
                        cats.append(c)
                u = r['Original source URL']
                add(r['Public source title'], u, '', cats[:2] or [2], src, q, u if 'instagram.com' in u else '')

    for lid, rec in leads.items():
        o = old.get(lid)
        if o and o['status'] in KEEP:
            for k in ('status', 'reason', 'hook', 'photo', 'priority', 'name', 'category_ids'):
                rec[k] = o[k]
            rec['first_seen'] = o.get('first_seen', rec['first_seen'])
    for lid, o in old.items():
        if lid not in leads and o['status'] in KEEP:
            leads[lid] = o

    cats = json.load(open(os.path.join(ROOT, 'research', 'local-source-discovery.json')))['categories']
    cat_names = {c['id']: c['original_category'] for c in cats}
    recs = sorted(leads.values(), key=lambda r: ({'published': 0, 'awaiting_photo': 1, 'verified': 2, 'check': 3, 'unverified': 4, 'rejected': 5}[r['status']], r['priority'] == 'low', r['name'].lower()))
    by_status, by_reason, by_cat = {}, {}, {}
    for r in recs:
        by_status[r['status']] = by_status.get(r['status'], 0) + 1
        if r['status'] == 'rejected':
            by_reason[r['reason']] = by_reason.get(r['reason'], 0) + 1
        for c in r['category_ids']:
            k = f"{c} {cat_names.get(c, '')}"
            by_cat[k] = by_cat.get(k, 0) + 1
    doc = {
        'asof': datetime.date.today().isoformat(),
        'purpose': 'Every scraped lead, normalized and deduplicated. A lead becomes a roster entry only after a public professional page confirms the person, a Seattle-hub base and the work; a story needs a dated hook and a credited photo on top of that.',
        'statuses': ['unverified', 'check', 'verified', 'awaiting_photo', 'published', 'rejected'],
        'audit': {'by_status': by_status, 'rejected_by_reason': by_reason, 'by_category': dict(sorted(by_cat.items(), key=lambda kv: -kv[1]))},
        'leads': recs,
    }
    json.dump(doc, open(OUT, 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(doc['audit'], ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()

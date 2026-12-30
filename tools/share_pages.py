#!/usr/bin/env python3
"""Build one small share page per story so Facebook, X and texts show the story itself.

For every story in index.html this writes:
  s/<slug>/index.html   share page with the story's headline, summary and card image
                        (people who open it are sent straight to the story on the site)
  Music stories may use their credited photo. The publication masthead is the fallback.
Run from the repo root. Safe to run repeatedly; only changed stories are rewritten.
"""
import hashlib, html, json, os, re, shutil, sys
from email.utils import format_datetime
from datetime import datetime, timezone
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import music_only, seo_links  # links between stories, the All Stories page and the pages of older stories
SHARE_ART = 'img/og-share.jpg?v=silver1'

SITE = 'https://seattlesinner.com'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LABEL = {'crime': 'Crime Watch', 'streets': 'Seattle News', 'politics': 'City Hall', 'housing': 'Homes',
         'tech': 'Tech', 'culture': 'Arts & Culture', 'music': 'Music', 'food': 'Food & Drink', 'people': 'People',
         'cover': 'Seattle Stories', 'sports': 'Sports', 'stage': 'On Stage', 'business': 'Business',
         'news': 'Seattle News', 'transit': 'Getting Around'}
LINKS = None  # set in main()
NAVY, GOLD, CREAM = (10, 26, 51), (232, 184, 24), (248, 244, 234)
NAME = 'The Guitar Doug Report'


# Dec 21, 2026 (owner): Seattle music scene and Crime Watch only. See music_only.py.


def stories():
    s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    i = s.index('const STORIES=') + len('const STORIES=')
    arr, _ = json.JSONDecoder().raw_decode(s[i:])
    ap = os.path.join(ROOT, 'data', 'archive.json')
    if os.path.exists(ap):  # archived stories keep their pages and stay in the sitemap
        try:
            arc = json.load(open(ap, encoding='utf-8'))
        except Exception:
            arc = []
        have = {x.get('slug') for x in arr if isinstance(x, dict)}
        for x in arc if isinstance(arc, list) else []:
            if isinstance(x, dict) and x.get('slug') not in have and not retired(x.get('slug')):
                arr.append(x); have.add(x.get('slug'))
    return [x for x in arr if x.get('slug') and x.get('title') and re.fullmatch(r'[a-z0-9-]+', x['slug'])]


def retired(slug):
    """An archived story whose page was taken down on purpose (noindex) stays down."""
    p = os.path.join(ROOT, 's', str(slug), 'index.html')
    try:
        return os.path.exists(p) and 'noindex' in open(p, encoding='utf-8').read()
    except Exception:
        return False


def seo_title(x):
    """Search title: the story's seo_title, or its headline when it has none."""
    return str(x.get('seo_title') or x['title']).strip()


REGION = ['seattle']
# Search words for stories that have no hand-written seo_desc / keywords (new stories from
# the daily routines). Invisible metadata only: the headline and story text are never changed.
_SKIP = {'the', 'a', 'an', 'and', 'or', 'of', 'at', 'in', 'on', 'for', 'to', 'with', 'by', 'from', 'its', 'his', 'her', 'their',
         'this', 'that', 'these', 'next', 'last', 'more', 'most', 'every', 'several', 'some', 'many', 'each', 'after', 'before', 'still', 'today',
         'tonight', 'tomorrow', 'week', 'weekend', 'free', 'dec', 'nov', 'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct',
         'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december',
         'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'it', 'he', 'she', 'they', 'we', 'you', 'i',
         'here', 'what', 'where', 'when', 'how', 'why', 'who', 'one', 'two', 'three', 'plus', 'also', 'but', 'so', 'as', 'is', 'are'}
_GENERIC = {'u.s', 'day', 'days', 'year', 'avenue', 'street', 'road', 'north american', 'north america', 'america', 'american', 'tickets', 'doors', 'music', 'show', 'shows'}
_JOIN = {'of', '&', 'de', 'du', 'la', 'le', 'von', 'van', 'the'}


def _names(text, headline=False):
    """Proper names in a headline or summary (runs of capitalized words), lower-cased.
    A headline written in Title Case gives no names, because every word is capitalized."""
    text = str(text or '').replace('’', "'")
    words = re.findall(r"\w[\w'.&+-]*", text)
    if headline and words:
        big = [w for w in words if w[:1].isupper() and w.lower() not in _SKIP and w.lower() not in _JOIN]
        small = [w for w in words if w[:1].islower() and w.lower() not in _JOIN]
        if len(small) < len(big): return []
    res = []
    for sent in re.split(r'(?<=[a-z0-9][.!?])\s+(?=[A-Z])|[,;:()\[\]"!?|/]|\s[-–—]\s|\s\'|\'\s|\'$|^\'', text):
        toks = re.findall(r"\w[\w'.&+-]*", sent or '')
        runs, cur, start = [], [], 0
        def close():
            if cur: runs.append((start, list(cur)))
            cur.clear()
        for i, w in enumerate(toks):
            b = w.rstrip('.')
            low = b.lower()
            poss = low.endswith("'s")
            if poss: b, low = b[:-2], low[:-2]
            if cur and low in _JOIN and i + 1 < len(toks) and toks[i + 1][:1].isupper() and toks[i + 1].lower() not in _SKIP:
                cur.append(b); continue
            if low in _SKIP or low in ('am', 'pm', 'a.m', 'p.m', 'st', 'nd', 'rd', 'th'):
                close(); continue
            if b[:1].isupper() or (b[:1].isdigit() and cur):
                if not cur: start = i
                cur.append(b)
            else:
                close()
            if poss: close()
        close()
        for st, run in runs:
            while run and run[-1].lower() in _JOIN: run = run[:-1]
            if not run or len(run) > 5: continue
            if len(run) == 1 and st == 0: continue  # a capital that only starts the sentence
            p = ' '.join(run).lower().strip()
            if len(p) > 2 and p not in _GENERIC and not re.fullmatch(r'[\d\s.-]+', p): res.append(p)
    return list(dict.fromkeys(res))


def _trim(t, n=160):
    t = re.sub(r'\s+', ' ', str(t or '')).strip()
    if len(t) <= n: return t
    cut = t[:n - 1].rsplit(' ', 1)[0].rstrip(',;:-')
    return cut + '…'


def seo_desc(x):
    """Search description: the story's seo_desc, else its summary (or first paragraph), kept under 160 characters."""
    if x.get('seo_desc'): return str(x['seo_desc']).strip()
    body = x.get('body')
    first = body[0] if isinstance(body, list) and body else (body if isinstance(body, str) else '')
    return _trim(x.get('dek') or re.sub(r'<[^>]+>', '', str(first or '')) or NAME)


def seo_keywords(x):
    """Search words: the story's own keywords, else names from its headline and summary plus the place."""
    k = x.get('keywords') or []
    if isinstance(k, str):
        k = k.split(',')
    k = [str(w).strip() for w in k if str(w).strip()]
    if not k:
        k = list(REGION)
        body = x.get('body')
        first = body[0] if isinstance(body, list) and body else (body if isinstance(body, str) else '')
        k += (_names(x.get('title'), True)[:4] + _names(x.get('dek'))[:5] + _names(re.sub(r'<[^>]+>', '', str(first or '')))[:4])
        lab = (LABEL.get(x.get('topic')) if isinstance(globals().get('LABEL'), dict) else '') or ''
        if lab: k.append(lab.lower())
        k = [w for w in k if not re.search(r'\bfree\b', w)][:9]
    return ', '.join(dict.fromkeys(k))


def update_archived_mastheads(known):
    """Keep the links for older stories. Change only the preview metadata."""
    from pathlib import Path
    mast = SITE + '/' + SHARE_ART
    for file in (Path(ROOT) / 's').glob('*/index.html'):
        if file.parent.name in known:
            continue
        original = file.read_text(encoding='utf-8')
        head, end, body = original.partition('</head>')
        if not end or 'og:image' not in head:
            continue
        head = re.sub(r'(<meta (?:property="og:image(?::secure_url)?"|name="twitter:image") content=")[^"]*"', lambda m: m[1] + mast + '"', head)
        head = re.sub(r'(<meta property="og:image:alt" content=")[^"]*"', lambda m: m[1] + html.escape(NAME, quote=True) + '"', head)
        head = re.sub(r'("image"\s*:\s*\[\s*")[^"]+/img/share/[^"]*"', lambda m: m[1] + mast + '"', head)
        changed = head + end + body
        if changed != original:
            file.write_text(changed, encoding='utf-8')


def article_data(x, img):
    """schema.org NewsArticle block so search engines can read the story."""
    d = {'@context': 'https://schema.org', '@type': 'NewsArticle',
         'headline': (x['title'] or '')[:110],
         'description': seo_desc(x),
         'image': [img],
         'mainEntityOfPage': f'{SITE}/s/{x["slug"]}/',
         'author': {'@type': 'Organization', 'name': NAME, 'url': SITE + '/'},
         'publisher': {'@type': 'Organization', 'name': NAME, 'url': SITE + '/',
                       'logo': {'@type': 'ImageObject', 'url': SITE + '/' + SHARE_ART}}}
    if seo_keywords(x):
        d['keywords'] = seo_keywords(x)
    if x.get('date') and (not x.get('rollout_undated') or x.get('until')):
        d['datePublished'] = x['date']
        d['dateModified'] = x.get('revised') or x['date']
    if x.get('storyKind'):
        d['articleSection'] = x['storyKind']
    return json.dumps(d, ensure_ascii=False).replace('</', '<\\/')


def story_photo(x):
    """Every story page shows a photo (owner, Dec 21, 2026). A crime story with no photo of its own gets the same
    file photo the site shows: its neighborhood, the courthouse for court news, or Seattle Police (crimephotos.js)."""
    p = x.get('photo') if isinstance(x.get('photo'), dict) else None
    if p and p.get('src') and p.get('credit') and not (p.get('graphic') and x.get('topic') == 'crime'):
        return p
    if x.get('topic') != 'crime':
        return None
    try:
        js = open(os.path.join(ROOT, 'crimephotos.js'), encoding='utf-8').read()
        L = json.loads('[' + js.split('const P=[', 1)[1].split('\n];', 1)[0] + ']')
    except Exception:
        return p
    text = f'{x.get("title") or ""} {x.get("dek") or ""}'
    word = lambda k: re.search(r'(^|[^a-z])' + k + r'($|[^a-z])', text, re.I)
    named = [f for f in L if f[0][0] not in ('police', 'court', 'state') and any(word(k) for k in f[0])]
    court = re.search(r'sentenc|charge|court|judge|trial|plead|guilty|prosecut|indict|jail|inmate', text, re.I)
    police = [f for f in L if f[0][0] == 'police']
    h = 7
    for c in x['slug']:
        h = (h * 31 + ord(c)) & 0xffffffff
    f = named[0] if named else [f for f in L if f[0][0] == 'court'][0] if court else police[h % len(police)]
    return {'src': f[1] + '1280' + f[2], 'alt': f[7] + ', a file photo', 'credit': f[4], 'license': f[5], 'license_url': f[6],
            'page': f[3], 'note': f'File photo: {f[7]}. This is not the scene.'}


def preview(x):
    """Credit lives in the alternative text and the visible caption on the destination."""
    p = x.get('photo') or {}
    if (x.get('topic') == 'music' and x.get('storyKind') and not p.get('graphic')
            and all(p.get(k) for k in ('credit', 'license', 'page', 'alt'))
            and re.fullmatch(r'https://[^\s<>"\']+', str(p.get('src') or ''))):
        return p['src'], f'{p["alt"]} · {p["credit"]} · {p["license"]}'
    return SITE + '/' + SHARE_ART, NAME


def linked_text(text, links, seen):
    """Link names and original reporting at first mention, before HTML escaping."""
    pieces = []
    start = 0
    while True:
        candidates = [(text.find(k, start), -len(k), k) for k, url in links.items()
                      if k and k not in seen and k in text[start:] and re.fullmatch(r'https://[^\s<>"\']+', url)]
        if not candidates:
            return ''.join(pieces) + html.escape(text[start:])
        i, _, key = min(candidates)
        pieces.append(html.escape(text[start:i]))
        pieces.append(f'<a href="{html.escape(links[key])}">{html.escape(key)}</a>')
        seen.add(key)
        start = i + len(key)


def article_html(x):
    """The story's own text, readable without scripts."""
    e = lambda v: html.escape(str(v or ''), quote=True)
    out = [f'<h1>{e(x["title"])}</h1>']
    if x.get('date') and (not x.get('rollout_undated') or x.get('until')):
        out.append(f'<time datetime="{e(x["date"])}">{e(seo_links.nice(x["date"]))}</time>')
    if x.get('storyKind'):
        out.append(f' · {e(x["storyKind"])}')
        if x.get('revised') and x['revised'] != x.get('date'):
            out.append(f' · Updated {e(seo_links.nice(x["revised"]))}')
    if x.get('dek'):
        out.append(f'<p><em>{e(x["dek"])}</em></p>')
    p = story_photo(x)
    if p:
        caption = p.get('note') or (p.get('caption') if x.get('storyKind') else '')
        note = f'{e(caption)} ' if caption and caption not in p.get('credit', '') else ''
        lic = f' · <a href="{e(p.get("license_url"))}">{e(p["license"])}</a>' if p.get('license') and str(p.get('license_url') or '').startswith('http') else (f' · {e(p["license"])}' if p.get('license') else '')
        src = f' · <a href="{e(p["page"])}">source</a>' if str(p.get('page') or '').startswith('http') else ''
        url = str(p['src']) if str(p['src']).startswith('http') else '/' + str(p['src']).lstrip('/')
        out.append(f'<figure><img src="{e(url)}" alt="{e(p.get("alt"))}" style="max-width:100%;height:auto"><figcaption>{note}{"Graphic" if p.get("graphic") else "Photo"}: {e(p.get("credit"))}{lic}{src}</figcaption></figure>')
    if x.get('correction'):
        out.append(f'<aside><strong>Correction · {e(seo_links.nice(x["correctionDate"]))}</strong> {e(x["correction"])}</aside>')
    if x.get('listen'):
        out.append(f'<p><a href="{e(x["listen"]["url"])}">{e(x["listen"]["title"])}</a></p>')
    seen = set()
    links_in_text = (x.get('links') or {}) if x.get('storyKind') else {}
    for p in x.get('body') or []:
        if not isinstance(p, str) or not p.strip():
            continue
        if p.startswith('#T '):  # listings table
            try:
                t = json.loads(p[3:])
            except Exception:
                continue
            cap = f'<caption>{e(t.get("title"))}</caption>' if t.get('title') else ''
            head = ''.join(f'<th>{e(c)}</th>' for c in t.get('head') or [])
            rows = ''.join('<tr>' + ''.join(f'<td>{e(c)}</td>' for c in row) + '</tr>' for row in t.get('rows') or [] if isinstance(row, list))
            out.append(f'<table>{cap}<tr>{head}</tr>{rows}</table>')
            continue
        out.append(f'<h2>{e(p[3:])}</h2>' if p.startswith('## ') else f'<p>{linked_text(p, links_in_text, seen)}</p>')
    def link_title(s):
        if x.get('storyKind') and s.get('title') and s.get('outlet'):
            return s['outlet'] + ' · ' + s['title']
        return s.get('outlet') or s.get('title') or s.get('url')
    links = [f'<li><a href="{e(s.get("url"))}">{e(link_title(s))}</a></li>'
             for s in (x.get('sources') or []) if isinstance(s, dict) and str(s.get('url') or '').startswith('http')]
    if links:
        out.append('<h2>Sources</h2><ul>' + ''.join(links) + '</ul>')
    return ''.join(out)


def listed(L):
    """Stories for the sitemap and feed: never crime, newest first."""
    keep = [x for x in L if x.get('topic') != 'crime' and (x.get('photo') or {}).get('pro') and re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(x.get('date') or ''))]
    return sorted(keep, key=lambda x: x['date'], reverse=True)


def write_if_changed(name, text):
    p = os.path.join(ROOT, name)
    if not os.path.exists(p) or open(p, encoding='utf-8').read() != text:
        open(p, 'w', encoding='utf-8').write(text)


def known_slugs():
    """Every story the site still has in its data, listed or not."""
    s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    i = s.index('const STORIES=') + len('const STORIES=')
    arr, _ = json.JSONDecoder().raw_decode(s[i:])
    try:
        arc = json.load(open(os.path.join(ROOT, 'data', 'archive.json'), encoding='utf-8'))
    except Exception:
        arc = []
    return {x.get('slug') for x in arr + (arc if isinstance(arc, list) else []) if isinstance(x, dict)}


def sitemap(L, older=()):
    S = sorted(listed(L) + list(older), key=lambda x: x['date'], reverse=True)
    e = lambda v: html.escape(str(v), quote=False)
    top = S[0]['date'] if S else '2026-01-01'
    rows = [f'<url><loc>{SITE}/</loc><lastmod>{top}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>',
            f'<url><loc>{SITE}/s/</loc><lastmod>{top}</lastmod><changefreq>daily</changefreq><priority>0.8</priority></url>']
    if os.path.exists(os.path.join(ROOT, 'standards', 'index.html')):
        rows.append(f'<url><loc>{SITE}/standards/</loc></url>')
    rows += [f'<url><loc>{SITE}/s/{e(x["slug"])}/</loc><lastmod>{x.get("revised") or x["date"]}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>' for x in S]
    write_if_changed('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(rows) + '\n</urlset>\n')


def feed(L):
    S = [x for x in listed(L) if not x.get('rollout_undated')][:50]
    e = lambda v: html.escape(str(v or ''), quote=False)
    rfc = lambda d: format_datetime(datetime(int(d[:4]), int(d[5:7]), int(d[8:10]), 12, tzinfo=timezone.utc))
    items = [f'<item><title>{e(x["title"])}</title><link>{SITE}/s/{e(x["slug"])}/</link><guid isPermaLink="true">{SITE}/s/{e(x["slug"])}/</guid><pubDate>{rfc(x["date"])}</pubDate><description>{e(x.get("dek"))}</description></item>' for x in S]
    built = f'<lastBuildDate>{rfc(S[0]["date"])}</lastBuildDate>' if S else ''
    write_if_changed('feed.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>{e(NAME)}</title><link>{SITE}/</link><description>{e(NAME)}: latest stories</description><language>en-us</language>{built}<atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/>\n' + '\n'.join(items) + '\n</channel></rss>\n')


def news_sitemap(L):
    """Google News sitemap: stories from the last two days, newest first."""
    from datetime import date, timedelta
    cut = (datetime.now(timezone.utc).date() - timedelta(days=2)).isoformat()
    S = [x for x in listed(L) if x['date'] >= cut and not x.get('rollout_undated')]
    e = lambda v: html.escape(str(v or ''), quote=False)
    rows = [f'<url><loc>{SITE}/s/{e(x["slug"])}/</loc><news:news><news:publication><news:name>{e(NAME)}</news:name><news:language>en</news:language></news:publication><news:publication_date>{x["date"]}</news:publication_date><news:title>{e(x["title"])}</news:title></news:news></url>' for x in S]
    write_if_changed('news-sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n' + '\n'.join(rows) + ('\n' if rows else '') + '</urlset>\n')


def page(x):
    img, alt = preview(x)
    dims = '' if img != SITE + '/' + SHARE_ART else '''<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
'''
    e = lambda v: html.escape(v or '', quote=True)
    twitter_alt = f'\n<meta name="twitter:image:alt" content="{e(alt)}">' if dims == '' else ''
    url = f'{SITE}/s/{x["slug"]}/'
    dest = f'/?story={x["slug"]}'
    desc = seo_desc(x)
    kw = seo_keywords(x)
    kwtag = f'<meta name="keywords" content="{e(kw)}">\n' if kw else ''
    pubtag = '' if x.get('rollout_undated') and not x.get('until') else f'<meta property="article:published_time" content="{e(x.get("date"))}">'
    if x.get('revised'):
        pubtag += f'\n<meta property="article:modified_time" content="{e(x["revised"])}">'
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(seo_title(x))} | The Guitar Doug Report</title>
<meta name="description" content="{e(desc)}">
{kwtag}<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="The Guitar Doug Report">
<meta property="og:title" content="{e(x["title"])}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{e(img)}">
<meta property="og:image:secure_url" content="{e(img)}">
{dims}<meta property="og:image:alt" content="{e(alt)}">
{pubtag}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(x["title"])}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{e(img)}">{twitter_alt}
<script type="application/ld+json">{article_data(x, img)}</script>
<script>location.replace({json.dumps(dest)})</script>
<link rel="stylesheet" href="/network-type.css?v=1230s1"><link rel="stylesheet" href="/network-reading.css?v=1230s1">
<style>body{{margin:0;background:#070707;color:#F6F6F6;font:19px/1.6 "PT Serif",Georgia,serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px;box-sizing:border-box}}a{{color:#C4C4C4}}</style>
</head><body><main style="max-width:680px;padding:24px">{article_html(x)}<p><a href="{dest}">Read on The Guitar Doug Report</a></p>{LINKS.more(x['slug']) if LINKS else ''}</main></body></html>
'''


def redirects():
    # The reader and /s/ pages share the same map. Rebuilds must never relist duplicates.
    src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    raw = src.partition('const STORY_REDIRECTS=')[2]
    return json.JSONDecoder().raw_decode(raw)[0] if raw else {}


def alias_page(x):
    dest = '/?story=' + x['slug']
    head = page(x).split('<script type="application/ld+json">', 1)[0]
    return head + f'''<meta name="robots" content="noindex,follow">
<script>location.replace({json.dumps(dest)})</script>
<meta http-equiv="refresh" content="0;url={dest}">
</head><body><main><a href="{dest}">{html.escape(x["title"])}</a></main></body></html>
'''


def main():
    global LINKS
    music_only.run()
    L = stories()
    targets = {x['slug']: x for x in L}
    aliases = redirects()
    known = known_slugs() | set(targets) | set(aliases)
    LINKS = seo_links.Links(ROOT, SITE, NAME)
    older = LINKS.older(known)
    LINKS.arrange(listed(L) + older)
    for x in L:
        d = os.path.join(ROOT, 's', x['slug']); os.makedirs(d, exist_ok=True)
        p = os.path.join(d, 'index.html'); new = page(x)
        if not os.path.exists(p) or open(p, encoding='utf-8').read() != new:
            open(p, 'w', encoding='utf-8').write(new)
    for old, target in aliases.items():
        if old in targets or not re.fullmatch(r'[a-z0-9-]+', old):
            raise ValueError(f'Invalid or duplicate story alias {old}')
        if target not in targets:
            continue  # Keep the last generated link if a future run retires the destination.
        os.makedirs(os.path.join(ROOT, 's', old), exist_ok=True)
        write_if_changed(f's/{old}/index.html', alias_page(targets[target]))
    update_archived_mastheads(known)
    LINKS.refresh_older(known)
    # The archive lists all published stories. Keep distribution rules separate.
    LINKS.arrange(L + older)
    LINKS.index(f'{SITE}/{SHARE_ART}')
    sitemap(L, older)
    feed(L)
    news_sitemap(L)
    print(f'{len(L)} stories')


if __name__ == '__main__':
    main()

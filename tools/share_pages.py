#!/usr/bin/env python3
"""Build one small share page per story so Facebook, X and texts show the story itself.

For every story in index.html this writes:
  s/<slug>/index.html   share page with the story's headline, summary and card image
                        (people who open it are sent straight to the story on the site)
  img/share/<slug>-<hash>.jpg   1200x630 headline card used as the preview picture
Run from the repo root. Safe to run repeatedly; only changed stories are rewritten.
"""
import hashlib, html, json, os, re, shutil, sys
from email.utils import format_datetime
from datetime import datetime, timezone
from PIL import Image, ImageDraw, ImageFont

SITE = 'https://theguitardougreport.com'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'tools', 'fonts')
LABEL = {'crime': 'Crime Watch', 'streets': 'Seattle News', 'politics': 'City Hall', 'housing': 'Homes',
         'culture': 'Arts & Culture', 'music': 'Music', 'food': 'Food & Drink', 'people': 'People',
         'cover': 'Seattle Stories', 'sports': 'Sports', 'stage': 'On Stage', 'business': 'Business',
         'news': 'Seattle News', 'transit': 'Getting Around'}
NAVY, GOLD, CREAM = (10, 26, 51), (232, 184, 24), (248, 244, 234)
NAME = 'The Guitar Doug Report'
MASTHEAD = os.path.join(ROOT, 'img', 'masthead.png')


# Owner's rule (Dec 2 and Dec 14, 2026): every Seattle story is club and music venue news.
# Runs on GitHub before the pages are built, so no routine can slip a tech, movie or
# general-news story onto the site, its feed, its sitemaps or its Headlines list.
VENUE_TOPICS = {'music', 'burlesque'}
SEA_AREA = re.compile(r'seattle|tacoma|olympia|everett|bellingham|bellevue|redmond|auburn|ballard|fremont|capitol hill|belltown|georgetown|sodo|eastlake', re.I)
NOT_VENUE = {'josh-johnson-comedy-paramount-november-21', 'seattle-thanksgiving-weekend-2026-11-25',
             'the-outsiders-musical-paramount-seattle', 'nat-avengers-doomsday-opens-dec-18-2026-12-13',
             'nat-brad-bird-ray-gunn-70mm-netflix-2026-11-26', 'nat-cliff-booth-fincher-imax-netflix-dec-23-2026-12-01',
             'nat-cliff-booth-fincher-imax-opens-2026-11-24', 'nat-focker-in-law-hexed-thanksgiving-box-office-2026-11-22',
             'nat-frisco-king-samuel-l-jackson-paramount-dec-18-2026-12-08', 'nat-harry-potter-hbo-christmas-day-premiere-2026-12-06',
             'nat-hunger-games-sunrise-on-the-reaping-opens-2026-11-21', 'nat-jumanji-open-world-christmas-day-release-2026-12-09',
             'nat-ray-gunn-brad-bird-netflix-dec-18-2026-12-12', 'nat-violent-night-2-harbour-bell-dec-4-2026-11-29',
             'nat-voyager-1-one-light-day-from-earth-2026-11-21', 'nat-werwulf-eggers-christmas-day-trailer-2026-11-28',
             'nat-werwulf-robert-eggers-christmas-day-release-2026-12-10'}
RETIRED_PAGE = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
                '<meta http-equiv="refresh" content="0;url=/"><link rel="canonical" href="' + SITE + '/">'
                '<title>' + NAME + '</title></head><body><p><a href="/">' + NAME + '</a></p></body></html>\n')


def venue_news(x):
    """True for a club or music venue story; tech, movies, comedy and general news are out."""
    if not isinstance(x, dict):
        return False
    sl = str(x.get('slug') or '')
    if sl in NOT_VENUE or sl.startswith('tech-') or x.get('topic') not in VENUE_TOPICS:
        return False
    if sl.startswith('nat-'):  # a national tour story needs a Seattle-area date
        t = ' '.join([str(x.get('title') or ''), str(x.get('dek') or '')] + [str(b) for b in (x.get('body') or [])])
        return bool(SEA_AREA.search(t))
    return True


def venue_only():
    """Drop every story that isn't club or music venue news from the site data, and retire its page."""
    off = set(NOT_VENUE)
    ip = os.path.join(ROOT, 'index.html')
    s = open(ip, encoding='utf-8').read()
    i = s.index('const STORIES=') + len('const STORIES=')
    arr, end = json.JSONDecoder().raw_decode(s[i:])
    keep = [x for x in arr if venue_news(x)]
    off |= {str(x.get('slug')) for x in arr if isinstance(x, dict) and not venue_news(x)}
    if len(keep) != len(arr):
        open(ip, 'w', encoding='utf-8').write(s[:i] + json.dumps(keep, ensure_ascii=False) + s[i + end:])
    for name in ('archive.json', 'headlines.json'):
        fp = os.path.join(ROOT, 'data', name)
        if not os.path.exists(fp):
            continue
        try:
            d = json.load(open(fp, encoding='utf-8'))
        except Exception:
            continue
        if name == 'archive.json' and isinstance(d, list):
            off |= {str(x.get('slug')) for x in d if isinstance(x, dict) and not venue_news(x)}
            new = [x for x in d if venue_news(x)]
        elif name == 'headlines.json' and isinstance(d, dict) and isinstance(d.get('items'), list):
            def slug_of(h):
                m = re.search(r'story=([a-z0-9-]+)', str(h.get('url') or ''))
                return str(h.get('story') or (m.group(1) if m else ''))
            new = dict(d); new['items'] = [h for h in d['items'] if not (isinstance(h, dict) and (slug_of(h) in off or slug_of(h).startswith('tech-')))]
        else:
            continue
        if new != d:
            open(fp, 'w', encoding='utf-8').write(json.dumps(new, indent=1, ensure_ascii=False))
    sd = os.path.join(ROOT, 's')
    for sl in os.listdir(sd) if os.path.isdir(sd) else []:
        if sl in off or sl.startswith('tech-'):
            pp = os.path.join(sd, sl, 'index.html')
            if os.path.exists(pp) and open(pp, encoding='utf-8').read() != RETIRED_PAGE:
                open(pp, 'w', encoding='utf-8').write(RETIRED_PAGE)
            for f in os.listdir(os.path.join(ROOT, 'img', 'share')) if os.path.isdir(os.path.join(ROOT, 'img', 'share')) else []:
                if f.endswith('.jpg') and f.rsplit('-', 1)[0] == sl:
                    os.remove(os.path.join(ROOT, 'img', 'share', f))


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


def font(names, size):
    for n in names:
        for d in (FONTS, '/usr/share/fonts/truetype/dejavu'):
            p = os.path.join(d, n)
            if os.path.exists(p):
                f = ImageFont.truetype(p, size)
                try:
                    f.set_variation_by_name('Bold')
                except Exception:
                    pass
                return f
    return ImageFont.load_default()


def wrap(d, text, f, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= width or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur:
        lines.append(cur)
    return lines


_BG = None
def _bg():
    """Navy radial background, same as the site's page background."""
    global _BG
    if _BG is None:
        W, H = 1200, 630
        _BG = Image.new('RGB', (W, H)); px = _BG.load()
        for yy in range(H):
            for xx in range(W):
                dx = (xx - W / 2) / (W * 1.2); dy = yy / (H * 0.6)
                t = min(1.0, (dx * dx + dy * dy) ** 0.5 / 0.55)
                px[xx, yy] = (int(18 - 8 * t), int(48 - 28 * t), int(92 - 52 * t))
    return _BG


def card(x, out):
    """Share picture: the site's own masthead, navy background and Playfair headline. No labels, no slogans."""
    W, H = 1200, 630
    im = _bg().copy()
    mh = Image.open(os.path.join(ROOT, 'img', 'mast-2027.png')).convert('RGB')
    mw = 640; mh = mh.resize((mw, int(mh.height * mw / mh.width)), Image.LANCZOS)
    im.paste(mh, ((W - mw) // 2, 34))
    d = ImageDraw.Draw(im)
    top = 34 + mh.height + 36
    pf = os.path.join(ROOT, 'tools', 'fonts', 'PlayfairDisplay[wght].ttf')
    for size in range(76, 32, -2):
        f = ImageFont.truetype(pf, size)
        try: f.set_variation_by_axes([700])
        except Exception: pass
        lines = wrap(d, x['title'], f, W - 140)
        lh = int(size * 1.16)
        if len(lines) <= 3 and top + lh * len(lines) <= H - 44:
            break
    y = top + (H - 44 - top - lh * len(lines)) // 2
    for ln in lines:
        lw = d.textlength(ln, font=f)
        d.text(((W - lw) / 2, y), ln, font=f, fill=(255, 255, 255))
        y += lh
    d.rectangle((0, H - 8, W, H), fill=(232, 0, 11))
    im.save(out, quality=88, optimize=True)


def home_card(out, domain):
    W, H = 1200, 630
    im = _bg().copy()
    mh = Image.open(os.path.join(ROOT, 'img', 'mast-2027.png')).convert('RGB')
    mw = 1000; mh = mh.resize((mw, int(mh.height * mw / mh.width)), Image.LANCZOS)
    im.paste(mh, ((W - mw) // 2, 110))
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(os.path.join(ROOT, 'tools', 'fonts', 'LibreFranklin[wght].ttf'), 30)
    try: f.set_variation_by_axes([700])
    except Exception: pass
    t = domain.upper(); tw = d.textlength(t, font=f)
    d.text(((W - tw) / 2, 110 + mh.height + 48), t, font=f, fill=(243, 233, 210))
    d.rectangle((0, H - 8, W, H), fill=(232, 0, 11))
    im.save(out, quality=88, optimize=True)

def article_data(x, img):
    """schema.org NewsArticle block so search engines can read the story."""
    d = {'@context': 'https://schema.org', '@type': 'NewsArticle',
         'headline': (x['title'] or '')[:110],
         'description': seo_desc(x),
         'image': [f'{SITE}/{img}'],
         'mainEntityOfPage': f'{SITE}/s/{x["slug"]}/',
         'author': {'@type': 'Organization', 'name': NAME, 'url': SITE + '/'},
         'publisher': {'@type': 'Organization', 'name': NAME, 'url': SITE + '/',
                       'logo': {'@type': 'ImageObject', 'url': SITE + '/' + os.path.relpath(MASTHEAD, ROOT).replace(os.sep, '/')}}}
    if seo_keywords(x):
        d['keywords'] = seo_keywords(x)
    if x.get('date'):
        d['datePublished'] = d['dateModified'] = x['date']
    return json.dumps(d, ensure_ascii=False).replace('</', '<\\/')


def article_html(x):
    """The story's own text, readable without scripts."""
    e = lambda v: html.escape(str(v or ''), quote=True)
    out = [f'<h1>{e(x["title"])}</h1>']
    if x.get('dek'):
        out.append(f'<p><em>{e(x["dek"])}</em></p>')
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
        out.append(f'<h2>{e(p[3:])}</h2>' if p.startswith('## ') else f'<p>{e(p)}</p>')
    links = [f'<li><a href="{e(s.get("url"))}">{e(s.get("outlet") or s.get("title") or s.get("url"))}</a></li>'
             for s in (x.get('sources') or []) if isinstance(s, dict) and str(s.get('url') or '').startswith('http')]
    if links:
        out.append('<h2>Sources</h2><ul>' + ''.join(links) + '</ul>')
    return ''.join(out)


def listed(L):
    """Stories for the sitemap and feed: never crime, newest first."""
    keep = [x for x in L if x.get('topic') != 'crime' and re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(x.get('date') or ''))]
    return sorted(keep, key=lambda x: x['date'], reverse=True)


def write_if_changed(name, text):
    p = os.path.join(ROOT, name)
    if not os.path.exists(p) or open(p, encoding='utf-8').read() != text:
        open(p, 'w', encoding='utf-8').write(text)


def sitemap(L):
    S = listed(L)
    e = lambda v: html.escape(str(v), quote=False)
    top = S[0]['date'] if S else '2026-01-01'
    rows = [f'<url><loc>{SITE}/</loc><lastmod>{top}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>']
    rows += [f'<url><loc>{SITE}/s/{e(x["slug"])}/</loc><lastmod>{x["date"]}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>' for x in S]
    write_if_changed('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(rows) + '\n</urlset>\n')


def feed(L):
    S = listed(L)[:50]
    e = lambda v: html.escape(str(v or ''), quote=False)
    rfc = lambda d: format_datetime(datetime(int(d[:4]), int(d[5:7]), int(d[8:10]), 12, tzinfo=timezone.utc))
    items = [f'<item><title>{e(x["title"])}</title><link>{SITE}/s/{e(x["slug"])}/</link><guid isPermaLink="true">{SITE}/s/{e(x["slug"])}/</guid><pubDate>{rfc(x["date"])}</pubDate><description>{e(x.get("dek"))}</description></item>' for x in S]
    built = f'<lastBuildDate>{rfc(S[0]["date"])}</lastBuildDate>' if S else ''
    write_if_changed('feed.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>{e(NAME)}</title><link>{SITE}/</link><description>{e(NAME)}: latest stories</description><language>en-us</language>{built}<atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/>\n' + '\n'.join(items) + '\n</channel></rss>\n')


def news_sitemap(L):
    """Google News sitemap: stories from the last two days, newest first."""
    from datetime import date, timedelta
    cut = (datetime.now(timezone.utc).date() - timedelta(days=2)).isoformat()
    S = [x for x in listed(L) if x['date'] >= cut]
    e = lambda v: html.escape(str(v or ''), quote=False)
    rows = [f'<url><loc>{SITE}/s/{e(x["slug"])}/</loc><news:news><news:publication><news:name>{e(NAME)}</news:name><news:language>en</news:language></news:publication><news:publication_date>{x["date"]}</news:publication_date><news:title>{e(x["title"])}</news:title></news:news></url>' for x in S]
    write_if_changed('news-sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n' + '\n'.join(rows) + ('\n' if rows else '') + '</urlset>\n')


def news_sitemap(L):
    """Google News sitemap: stories from the last two days, newest first."""
    from datetime import date, timedelta
    cut = (datetime.now(timezone.utc).date() - timedelta(days=2)).isoformat()
    S = [x for x in listed(L) if x['date'] >= cut]
    e = lambda v: html.escape(str(v or ''), quote=False)
    rows = [f'<url><loc>{SITE}/s/{e(x["slug"])}/</loc><news:news><news:publication><news:name>{e(NAME)}</news:name><news:language>en</news:language></news:publication><news:publication_date>{x["date"]}</news:publication_date><news:title>{e(x["title"])}</news:title></news:news></url>' for x in S]
    write_if_changed('news-sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n' + '\n'.join(rows) + ('\n' if rows else '') + '</urlset>\n')


def page(x, img):
    e = lambda v: html.escape(v or '', quote=True)
    url = f'{SITE}/s/{x["slug"]}/'
    dest = f'/?story={x["slug"]}'
    desc = seo_desc(x)
    kw = seo_keywords(x)
    kwtag = f'<meta name="keywords" content="{e(kw)}">\n' if kw else ''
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
<meta property="og:image" content="{SITE}/{img}">
<meta property="og:image:secure_url" content="{SITE}/{img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(x["title"])}">
<meta property="article:published_time" content="{e(x.get("date"))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(x["title"])}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{SITE}/{img}">
<script type="application/ld+json">{article_data(x, img)}</script>
<script>location.replace({json.dumps(dest)})</script>
<style>body{{margin:0;background:#0a1a33;color:#f8f4ea;font:18px/1.5 Georgia,serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px;box-sizing:border-box}}a{{color:#e8b818}}</style>
</head><body><main style="max-width:680px;padding:24px">{article_html(x)}<p><a href="{dest}">Read on The Guitar Doug Report</a></p></main></body></html>
'''


def main():
    venue_only()
    L = stories()
    os.makedirs(os.path.join(ROOT, 'img', 'share'), exist_ok=True)
    keep_s, keep_i = set(), set()
    for x in L:
        h = hashlib.sha1((x['title'] + '|' + str(x.get('topic')) + '|v3').encode()).hexdigest()[:8]
        img = f'img/share/{x["slug"]}-{h}.jpg'
        keep_i.add(os.path.basename(img)); keep_s.add(x['slug'])
        if not os.path.exists(os.path.join(ROOT, img)):
            card(x, os.path.join(ROOT, img))
        d = os.path.join(ROOT, 's', x['slug']); os.makedirs(d, exist_ok=True)
        p = os.path.join(d, 'index.html'); new = page(x, img)
        if not os.path.exists(p) or open(p, encoding='utf-8').read() != new:
            open(p, 'w', encoding='utf-8').write(new)
    # remove cards for old headlines; keep pages for removed stories so old links still land on the site
    for f in os.listdir(os.path.join(ROOT, 'img', 'share')):
        if f.endswith('.jpg') and f not in keep_i and f.rsplit('-', 1)[0] in keep_s:
            os.remove(os.path.join(ROOT, 'img', 'share', f))
    sitemap(L)
    feed(L)
    news_sitemap(L)
    print(f'{len(L)} stories')


if __name__ == '__main__':
    main()

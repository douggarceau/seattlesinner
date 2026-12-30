#!/usr/bin/env python3
"""Plain links for search engines and readers. Called by the share page builder; not run on its own.

  - every story page gets "More stories" links to the stories published just before and after it
  - s/index.html lists every story by month ("All Stories"), so each story has a link pointing to it
  - older stories that have left index.html and data/archive.json used to bounce readers to the front
    page. Their text is still in s/<slug>/, so the bounce is taken off and they are readable again.

Older stories stay out of the lists, and hidden from search engines, when they are: expired
"Today and Tonight" pages, headline-only pages, or mention a banned name (see banned_words.py).
Older crime stories and older shared tech-/nat- stories are not listed. Pages already marked noindex were
taken down on purpose and are never touched.
tools/replaced_stories.json: {"old-slug": "new-slug"} sends an older version to the story that replaced it.
Standard library only.
"""
import glob, html, json, os, re

NEAR = 3       # links to this many newer and this many older stories
MIN_WORDS = 60  # fewer words than this is only a headline
BAN = re.compile(r'\barts?[\s\-]+cent(?:er|re)s?\b|jamestownarts\.com|jamestown fine arts\b', re.I)
CRIME = re.compile(r'crime watch|\b(murder|homicide|stabb\w+|shooting|gunman|manslaughter|arraign\w*|indict\w*|arrest\w*)\b', re.I)
JUMP = re.compile(r'<script>location\.replace\([^<]*\)</script>\n?')
BOX = re.compile(r'<!--more-->.*?<!--/more-->', re.S)
MONTHS = ('January February March April May June July August September October November December').split()
E = lambda v: html.escape(str(v or ''), quote=True)


def nice(d):
    m = re.fullmatch(r'(\d{4})-(\d{2})-(\d{2})', str(d or ''))
    return f'{MONTHS[int(m[2]) - 1]} {int(m[3])}, {m[1]}' if m else ''


# Static editions use the same wordmark and section routes as the live reader.
WORDMARK = {
    'New York City Scream': ('New York City', 'SCREAM'),
    'The Boston Rambler': ('Boston', 'RAMBLER'),
    'Rhode Island Hurricane': ('Rhode Island', 'HURRICANE'),
    'The Guitar Doug Report': ('Guitar Doug Report', 'SEATTLE'),
}


SEATTLE = 'The Guitar Doug Report'
NETWORK_CONTACT = '<a class="nx" href="https://islandnewsmedia.com/">Island News Media</a><a class="nx nxc" href="mailto:publisher@islandnewsmedia.com">Contact the Publisher</a>'
LOCAL_CONTACT = '<a class="nx nxc" href="mailto:webmaster@seattlesinner.com">Contact Guitar Doug</a>'
LOCAL_SCRIPT = '<script src="/imx.js?v=1230s1" defer></script>'


# Google Analytics for the Seattle edition only (same snippet as index.html): seattlesinner.com reports to
# G-4V8SL4DPMW (Seattle Sinner property), theguitardougreport.com to G-6EP1DJLX5Z. Other editions have their own.
LOCAL_ANALYTICS = "<script>/* Google Analytics: each address reports to its own property */(function(){var id=/(^|\\.)seattlesinner\\.com$/i.test(location.hostname)?'G-4V8SL4DPMW':'G-6EP1DJLX5Z',s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',id)})();</script>"


def add_analytics(page):
    """Tag pages readers stay on. Pages that forward to the front page are counted there."""
    if 'googletagmanager.com/gtag/js' in page or "gtag('config'" in page or 'location.replace(' in page or 'http-equiv="refresh"' in page:
        return page
    return page.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + LOCAL_ANALYTICS, 1)


def seattle_markup(page):
    """Refresh the shared navigation on existing static pages, including unlisted ones."""
    page = add_analytics(page)
    page = page.replace(NETWORK_CONTACT, LOCAL_CONTACT)
    if '/imx.js' in page:
        return re.sub(r'(<script src="/imx\.js)(?:\?[^"]*)?"', r'\1?v=seattle1217p"', page)
    return page.replace('</body>', LOCAL_SCRIPT + '</body>', 1)


def archive_page(name, src='', unavailable=False):
    """Keep article markup and metadata intact. Retired URLs expose no story content."""
    top, bottom = WORDMARK[name]
    if unavailable:
        head = (f'<title>Story unavailable | {E(name)}</title>\n'
                '<meta name="robots" content="noindex">')
        body = ('<h1>Story unavailable</h1><p>This story is no longer available.</p>'
                '<p><a href="/s/">All Stories</a> · <a href="/">Home</a></p>')
        marker = ''
    else:
        head = src.split('</head>', 1)[0].split('<title>', 1)[1]
        head = '<title>' + re.sub(r'<style[^>]*>.*?</style>|<link rel="stylesheet"[^>]*>', '', head, flags=re.S).strip()
        body = re.search(r'<main[^>]*>(.*?)</main>', src, re.S)[1]
        marker = ' id="older-story"'
    sections = (('Music', '/'), ('Bands', '/?go=bands'), ('News', '/?section=news'),
                ('Other Events', '/?section=calendar'), ('All Stories', '/s/'))
    menu = ''.join(f'<a class="nb27" href="{url}">{label}</a>' for label, url in sections)
    return f'''<!doctype html>
<html lang="en" data-t27 data-skin27="nautical" data-ktop27><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{head}
<link{marker} rel="stylesheet" href="/archive-reader.css?v=1230s1">
<link rel="stylesheet" href="/network-type.css?v=1230s1"><link rel="stylesheet" href="/network-reading.css?v=1230s1">
<link rel="stylesheet" href="/theme27.css?v=1230s3">
</head><body>
<a class="skip27" href="#main27">Skip to content</a>
<div class="clsbar top"><span class="nav27x"><a class="nx" href="/">← Home</a>{LOCAL_CONTACT if name == SEATTLE else NETWORK_CONTACT}</span></div>
<div class="archive-page">
<header class="mast"><div><a class="wm27" href="/" aria-label="{E(name)}"><span class="k">{E(top)}</span><span class="n">{E(bottom)}</span><span class="r" aria-hidden="true"></span></a></div></header>
<nav id="nav" class="open27" aria-label="Sections">{menu}</nav>
<main id="main27"><article class="reader styled">{body}</article></main></div>
{LOCAL_SCRIPT if name == SEATTLE else '<script src="/imx.js?v=1230s1" defer></script>'}</body></html>
'''


class Links:
    def __init__(self, root, base, name, path='/'):
        """root: folder that holds s/. base: address of the site front page without a final slash.
        path: the front page's path on its own domain."""
        self.root, self.base, self.name, self.path = root, base, name, path
        self.order, self.place = [], {}

    def page(self, slug):
        return os.path.join(self.root, 's', slug, 'index.html')

    def replaced(self):
        p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'replaced_stories.json')
        try:
            m = json.load(open(p, encoding='utf-8'))
        except Exception:
            return {}
        out = {}
        for old in m:
            new, seen = m[old], {old}
            while new in m and new not in seen:
                seen.add(new); new = m[new]
            out[old] = new
        return out

    def older(self, known):
        """Mend the pages of stories that are no longer in the site's data. Returns the ones to list."""
        swap, keep = self.replaced(), []
        for p in sorted(glob.glob(os.path.join(self.root, 's', '*', 'index.html'))):
            slug = os.path.basename(os.path.dirname(p))
            if slug in known:
                continue
            src = open(p, encoding='utf-8').read()
            if 'noindex' in src or 'http-equiv="refresh"' in src or '</head>' not in src:
                continue
            new = src
            main = re.search(r'<main[^>]*>(.*?)</main>', BOX.sub('', src), re.S)
            words = len(re.sub(r'<[^>]+>', ' ', main[1]).split()) if main else 0
            date = re.search(r'article:published_time" content="(\d{4}-\d{2}-\d{2})"', src)
            title = re.search(r'<meta property="og:title" content="([^"]*)"', src)
            to = swap.get(slug)
            if to and (to in known or os.path.exists(self.page(to))):
                # the story was rewritten: send readers and search engines to the newer version
                new = re.sub(r'(<link rel="canonical" href=")[^"]*"', lambda m: f'{m[1]}{self.base}/s/{to}/"', new)
                new = JUMP.sub(lambda m: f'<script>location.replace({json.dumps(self.path + "s/" + to + "/")})</script>\n', new)
            elif slug.startswith('today-and-tonight-') or words < MIN_WORDS or not (date and title) or BAN.search(src):
                new = archive_page(self.name, unavailable=True)
            else:
                new = JUMP.sub('', new)
                new = re.sub(r'<p><a href="/[^"]*\?story=[^"]*">[^<]*</a></p>', '', new)
                if 'id="older-story"' not in new:
                    new = re.sub(r'(<main[^>]*>)', lambda m: f'{m[1]}<p class="byline"><a href="{self.path}">{E(self.name)}</a> · {nice(date[1])}</p>', new, count=1)
                    new = archive_page(self.name, new)
                if not re.match(r'(tech|nat)-', slug) and not CRIME.search(title[1] + ' ' + slug.replace('-', ' ') + ' ' + ' '.join(re.findall(r'<meta name="keywords" content="([^"]*)"', src))):
                    keep.append({'slug': slug, 'title': html.unescape(title[1]), 'date': date[1]})
                if '<!--more-->' not in new:
                    new = new.replace('</article></main>', '<!--more--><!--/more--></article></main>', 1)
            if new != src:
                open(p, 'w', encoding='utf-8').write(new)
        return keep

    def arrange(self, stories):
        self.order = sorted(stories, key=lambda x: (x['date'], x['slug']), reverse=True)
        self.place = {x['slug']: i for i, x in enumerate(self.order)}

    def refresh_older(self, known):
        for p in glob.glob(os.path.join(self.root, 's', '*', 'index.html')):
            slug = os.path.basename(os.path.dirname(p))
            src = open(p, encoding='utf-8').read()
            new = src
            if slug not in known and 'id="older-story"' in src:
                new = BOX.sub(lambda m: self.more(slug), src)
            if self.name == SEATTLE:
                new = seattle_markup(new)
            if new != src:
                open(p, 'w', encoding='utf-8').write(new)

    def item(self, x, date=False):
        kind = ' · ' + E(x['storyKind']) if date and x.get('storyKind') else ''
        return f'<li><a href="{self.path}s/{E(x["slug"])}/">{E(x["title"])}</a>{kind}{" · " + nice(x["date"]) if date else ""}</li>'

    def more(self, slug):
        """Links to the neighbouring stories. Only neighbours, so a new story changes a few pages, not all."""
        i = self.place.get(slug)
        near = [] if i is None else self.order[max(0, i - NEAR):i] + self.order[i + 1:i + 1 + NEAR]
        rows = ''.join(self.item(x) for x in near)
        return ('<!--more--><nav aria-label="More stories">' + (f'<h2>More stories</h2><ul>{rows}</ul>' if rows else '')
                + f'<p><a href="{self.path}s/">All stories</a></p></nav><!--/more-->')

    def index(self, share_img, head=''):
        """s/index.html: every listed story, newest first, by month."""
        url, title = f'{self.base}/s/', f'All Stories | {self.name}'
        desc = f'Browse features and dated reports from {self.name}, including Crime Watch.'
        out, month = [], None
        undated = [x for x in self.order if x.get('rollout_undated') and not x.get('until')]
        if undated:
            out.append('<h2>Category news</h2><ul>' + ''.join(self.item(x) for x in undated) + '</ul>')
        for x in self.order:
            if x.get('rollout_undated') and not x.get('until'):
                continue
            m = x['date'][:7]
            if m != month:
                out.append(('</ul>' if month else '') + f'<h2>{MONTHS[int(m[5:]) - 1]} {m[:4]}</h2><ul>')
                month = m
            out.append(self.item(x, True))
        if month:
            out.append('</ul>')
        ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'url': url, 'name': title, 'description': desc,
              'isPartOf': {'@type': 'WebSite', 'name': self.name, 'url': self.base + '/'}}
        page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{E(self.name)}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{E(share_img)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace('</', '<' + chr(92) + '/')}</script>
{head}<link rel="stylesheet" href="/network-type.css?v=1230s1"><link rel="stylesheet" href="/network-reading.css?v=1230s1">
<style>body{{margin:0;padding:24px 16px;box-sizing:border-box}}main{{margin:0 auto;max-width:820px}}main li{{margin:0 0 10px}}</style>
<link rel="stylesheet" href="/inside27.css?v=1230s1"><script src="/mast3d.js?v=1230h1" defer></script></head><body class="inside27"><header class="mast inside27-head"><a class="wm27" href="/" aria-label="The Guitar Doug Report home"><span class="k">Guitar Doug Report</span><span class="n">SEATTLE</span><span class="r" aria-hidden="true"></span></a></header><nav class="inside27-nav" aria-label="Sections"><a href="/">Front Page</a><a href="/s/" aria-current="page">Music News</a><a href="/?section=calendar">Other Events</a><a href="/?go=crime">Crime Watch</a></nav><main><h1>All Stories</h1>
<p><label for="sq">Search all stories</label><br><input type="search" id="sq" placeholder="Search stories" autocomplete="off" style="width:100%;max-width:420px;padding:8px 10px;font:inherit"></p>
{chr(10).join(out)}
<script>(function(){{var q=document.getElementById("sq");if(!q)return;q.addEventListener("input",function(){{var t=q.value.trim().toLowerCase();document.querySelectorAll("main li").forEach(function(li){{li.style.display=(!t||li.textContent.toLowerCase().indexOf(t)>-1)?"":"none"}})}})}})();</script>
</main></body></html>
'''
        p = os.path.join(self.root, 's', 'index.html')
        old = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
        if self.name == SEATTLE:
            page = seattle_markup(page)
        else:
            # Other editions get their script from imx_inject.py after this step.
            old = re.sub(r'<script src="[^"]*imx\.js[^"]*" defer></script>', '', old)
        if old != page:
            open(p, 'w', encoding='utf-8').write(page)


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
CSS = ('<style id="older-story">body{display:block!important;text-align:left!important;padding:24px 16px!important}'
       'main{margin:0 auto!important;max-width:720px!important}main nav li{margin:0 0 10px}</style>')
E = lambda v: html.escape(str(v or ''), quote=True)


def nice(d):
    m = re.fullmatch(r'(\d{4})-(\d{2})-(\d{2})', str(d or ''))
    return f'{MONTHS[int(m[2]) - 1]} {int(m[3])}, {m[1]}' if m else ''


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
                new = new.replace('</head>', '<meta name="robots" content="noindex"></head>', 1)
            else:
                new = JUMP.sub('', new)
                new = re.sub(r'<p><a href="/[^"]*\?story=[^"]*">[^<]*</a></p>', '', new)
                if 'id="older-story"' not in new:
                    new = new.replace('</head>', CSS + '</head>', 1)
                    new = re.sub(r'(<main[^>]*>)', lambda m: f'{m[1]}<p class="byline"><a href="{self.path}">{E(self.name)}</a> · {nice(date[1])}</p>', new, count=1)
                if not re.match(r'(tech|nat)-', slug) and not CRIME.search(title[1] + ' ' + slug.replace('-', ' ') + ' ' + ' '.join(re.findall(r'<meta name="keywords" content="([^"]*)"', src))):
                    keep.append({'slug': slug, 'title': html.unescape(title[1]), 'date': date[1]})
                if '<!--more-->' not in new:
                    new = new.replace('</main>', '<!--more--><!--/more--></main>', 1)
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
            if slug in known or 'id="older-story"' not in src:
                continue
            new = BOX.sub(lambda m: self.more(slug), src)
            if new != src:
                open(p, 'w', encoding='utf-8').write(new)

    def item(self, x, date=False):
        return f'<li><a href="{self.path}s/{E(x["slug"])}/">{E(x["title"])}</a>{" · " + nice(x["date"]) if date else ""}</li>'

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
        desc = f'Every story from {self.name}, newest first.'
        out, month = [], None
        for x in self.order:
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
{head}<link rel="stylesheet" href="/network-type.css?v=20261214a"><link rel="stylesheet" href="/network-reading.css?v=20261214a">
<style>body{{margin:0;padding:24px 16px;box-sizing:border-box}}main{{margin:0 auto;max-width:820px}}main li{{margin:0 0 10px}}</style>
</head><body><main><p class="byline"><a href="{self.path}">{E(self.name)}</a></p><h1>All Stories</h1>
{chr(10).join(out)}
</main></body></html>
'''
        p = os.path.join(self.root, 's', 'index.html')
        old = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
        # imx_inject.py adds its script line afterwards; ignore that line when deciding whether anything changed
        if re.sub(r'<script src="[^"]*imx\.js[^"]*" defer></script>', '', old) != page:
            open(p, 'w', encoding='utf-8').write(page)

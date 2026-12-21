#!/usr/bin/env python3
"""Owner rule, Dec 21, 2026: "if it's related to the music scene, then it's news. If not, it doesn't go anywhere on the site."
Keeps Seattle music stories and Crime Watch stories. Takes out every other story, wherever it was added from, with its share page
and headline. Run by share_pages.py on every publish, so a shared tech, film or politics story cannot come back.
Everything taken out stays in the git history."""
import json, os, re, shutil
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OFF = re.compile(r'^(tech|nat|pol)-')
# stories the owner had removed: travel, photographers, MoPOP
BLOCK = {'washington-ferries-holiday-king-tides-band-load-ins', 'mopop-janette-beckman-london-new-york', 'charles-peterson-nirvana-stage-diver'}


def keep(x):
    s = str(x.get('slug') or '')
    if x.get('topic') == 'crime':
        return True
    return (x.get('topic') in ('music', 'burlesque') or x.get('music') is True) and not OFF.match(s) and s not in BLOCK


def run():
    p = os.path.join(ROOT, 'index.html')
    t = open(p, encoding='utf-8').read()
    i = t.index('const STORIES=') + len('const STORIES=')
    L, n = json.JSONDecoder().raw_decode(t[i:])
    ap = os.path.join(ROOT, 'data', 'archive.json')
    raw = open(ap, encoding='utf-8').read()
    A = json.loads(raw)
    good, arch = [x for x in L if keep(x)], [x for x in A if keep(x)]
    ok = {x['slug'] for x in good + arch}
    gone = {x['slug'] for x in L + A if x.get('slug')} - ok
    if len(good) != len(L):
        open(p, 'w', encoding='utf-8').write(t[:i] + json.dumps(good, ensure_ascii=False).replace('</', '<\\/') + t[i + n:])
    if len(arch) != len(A):
        open(ap, 'w', encoding='utf-8').write(json.dumps(arch, ensure_ascii=False, indent=1 if raw.startswith('[\n') else None))
    S = os.path.join(ROOT, 's')
    for d in os.listdir(S):
        if re.fullmatch(r'[a-z0-9-]+', d) and os.path.isdir(os.path.join(S, d)) and (d in gone or (OFF.match(d) and d not in ok)):
            shutil.rmtree(os.path.join(S, d))
    hp = os.path.join(ROOT, 'data', 'headlines.json')
    H = json.load(open(hp, encoding='utf-8'))
    items = [x for x in H.get('items', []) if not x.get('story') or x['story'] in ok]
    if len(items) != len(H.get('items', [])):
        H['items'] = items
        open(hp, 'w', encoding='utf-8').write(json.dumps(H, ensure_ascii=False, indent=1))
    print('music only: took out', len(gone), 'stories')


if __name__ == '__main__':
    run()

"""Ensure every issue opener and every magazine story has a complete, sourced body."""
from pathlib import Path
import json
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
MIN_WORDS = 1500
WORD = re.compile(r"\b[\w]+(?:[-’'][\w]+)*\b")


def words(story):
    # Headlines, subheads, bylines, captions, tables, legends and citations are outside the count.
    return sum(len(WORD.findall(p)) for p in story.get('body', [])
               if isinstance(p, str) and not p.lstrip().startswith(('#', '= ')))


def check(stories, root=ROOT):
    issue = (root / 'magazine/index.html').read_text(encoding='utf-8')
    openings = json.loads(issue.split('id="data" type="application/json">', 1)[1].split('</script>', 1)[0])
    spread = {x['id']: x for x in openings}
    if not spread or len(spread) != len(openings):
        raise ValueError('Magazine needs distinct story identifiers')
    features = {x['slug']: x for x in stories if x.get('issue') or x.get('issuePage') or x.get('slug') in spread}
    issues = [f'{slug} has no complete article' for slug in spread.keys() - features.keys()]
    for slug, s in features.items():
        count = words(s)
        credit = {urlsplit(x['url']).hostname for x in s.get('sources', [])
                  if x.get('url', '').startswith(('https://', 'http://'))}
        if count < MIN_WORDS:
            issues.append(f'{slug} has {count} words, needs {MIN_WORDS}')
        if count != s.get('words') or not s.get('issue') or not s.get('issuePage'):
            issues.append(f'{slug} needs issue, issuePage and current words ({count})')
        if len(credit) < 2:
            issues.append(f'{slug} needs multiple reporting sources')
        if slug in spread:
            o = spread[slug]
            if (o.get('pg'), o.get('words'), o.get('min')) != (s.get('issuePage'), count, s.get('minutes')):
                issues.append(f'{slug} opener and article metadata disagree')
    if issues:
        raise ValueError('Magazine review required\n' + '\n'.join(issues))
    print(f'Magazine checked {len(features)} articles, {sum(map(words, features.values())):,} body words')


if __name__ == '__main__':
    from share_pages import stories
    check(stories())

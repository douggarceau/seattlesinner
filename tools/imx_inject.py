"""Adds the small support line / Contact the Publisher script (imx.js) to every public page (owner's request, Dec 14, 2026).
Safe to run again: pages that already have it are left alone."""
import os, sys
root = sys.argv[1] if len(sys.argv) > 1 else '.'
src = sys.argv[2] if len(sys.argv) > 2 else '/imx.js?v=1230a'
only = sys.argv[3] if len(sys.argv) > 3 else ''
SKIP = {'.git', 'node_modules', 'tools', 'preview', 'preview-light', 'independent-media'}
tag = '<script src="%s" defer></script>' % src
n = 0
for d, dirs, files in os.walk(os.path.join(root, only) if only else root):
    dirs[:] = [x for x in dirs if x not in SKIP]
    for f in files:
        if not f.endswith('.html'):
            continue
        p = os.path.join(d, f)
        s = open(p, encoding='utf-8').read()
        if 'imx.js' in s or 'http-equiv="refresh"' in s:
            continue
        i = s.rfind('</body>')
        s = s[:i] + tag + s[i:] if i >= 0 else s + tag
        open(p, 'w', encoding='utf-8').write(s)
        n += 1
print('imx.js added to', n, 'pages')

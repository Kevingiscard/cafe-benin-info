#!/usr/bin/env python3
"""Optimisation locale et sans suppression : (1) regroupe les feuilles de style de chaque page en un seul
fichier minifié (les fichiers d'origine restent en place) ; (2) ajoute une variante 800 px aux grandes images WebP
de contenu, avec srcset et sizes ; (3) recompresse les variantes d'en-tête quand le gain dépasse 15 %.
Idempotent : relancer ne change rien."""
import re, glob, hashlib, os, subprocess

def minify(css):
    css = re.sub(r'/\*[\s\S]*?\*/', '', css)
    css = re.sub(r'\s+', ' ', css)
    css = re.sub(r'\s*([{};,>])\s*', r'\1', css)
    css = re.sub(r':\s+', ':', css)
    return css.replace(';}', '}').strip()

# --- 1. images
def size(p): return os.path.getsize(p)
def reencode(path, q=72):
    tmp = path + '.tmp.webp'
    subprocess.run(['convert', path, '-strip', '-quality', str(q), '-define', 'webp:method=6', tmp], check=True)
    if size(tmp) < size(path) * 0.85: os.replace(tmp, path); return True
    os.remove(tmp); return False
for p in glob.glob('img/*-700.webp') + glob.glob('img/ch-*.webp') + glob.glob('img/*-800.webp'):
    if not re.search(r'-800\.webp$', p) or True: reencode(p)

def variant(name, width=800):
    src = 'img/%s.webp' % name; dst = 'img/%s-%d.webp' % (name, width)
    if not os.path.exists(src): return None
    if not os.path.exists(dst):
        subprocess.run(['convert', src, '-strip', '-resize', '%dx' % width, '-quality', '74', '-define', 'webp:method=6', dst], check=True)
        if size(dst) >= size(src) * 0.9: os.remove(dst); return None
    return dst
IMG = re.compile(r'<img\b([^>]*?)>')
def fix_img(m):
    a = m.group(1)
    if 'srcset=' in a or 'class="hero-img"' in a or 'chapter-hero-img' in a: return m.group(0)
    s = re.search(r'src="img/([^"/]+)\.webp"', a); w = re.search(r'width="(\d+)"', a)
    if not s or not w or int(w.group(1)) < 900 or re.search(r'-\d+$', s.group(1)): return m.group(0)
    v = variant(s.group(1))
    if not v: return m.group(0)
    full = int(w.group(1))
    add = ' srcset="%s 800w, img/%s.webp %dw" sizes="(max-width:1000px) 100vw, 960px"' % (v, s.group(1), full)
    return '<img' + re.sub(r'(src="img/[^"]+")', lambda x: x.group(1) + add, a, 1) + '>'

# --- 2. css bundles
LINK = re.compile(r'<link rel="stylesheet" href="([^"]+)">')
for f in sorted(glob.glob('*.html')):
    h = open(f, encoding='utf8').read(); o = h
    h = IMG.sub(fix_img, h)
    links = [(m.group(0), m.group(1)) for m in LINK.finditer(h)]
    css = [(t, u) for t, u in links if u.split('?')[0] != 'print.css' and not u.startswith('b-')]
    if len(css) >= 2 and all(os.path.exists(u.split('?')[0]) for _, u in css):
        body = '\n'.join(minify(open(u.split('?')[0], encoding='utf8').read()) for _, u in css)
        name = 'b-%s.css' % hashlib.sha256(body.encode()).hexdigest()[:10]
        if not os.path.exists(name): open(name, 'w', encoding='utf8').write(body)
        first = True
        for t, u in css:
            h = h.replace(t, '<link rel="stylesheet" href="%s">' % name if first else '', 1); first = False
    if h != o: open(f, 'w', encoding='utf8').write(h)

import glob, pathlib, re
ENG = ''
for f in ('src/remote.js', 'src/kunci.js', 'src/akses.js'):
    ENG += '<script>\n' + pathlib.Path(f).read_text(encoding='utf-8') + '\n</script>\n'
n = 0
for p in glob.glob('docs/*.html'):
    q = pathlib.Path(p)
    s = q.read_text(encoding='utf-8')
    s = re.sub(r'<!--WZ_ENGINE-->.*?<!--/WZ_ENGINE-->\n?', '', s, flags=re.S)
    m = re.search(r'<body[^>]*>\n?', s)
    if not m:
        continue
    s = s[:m.end()] + '<!--WZ_ENGINE-->\n' + ENG + '<!--/WZ_ENGINE-->\n' + s[m.end():]
    q.write_text(s, encoding='utf-8')
    n += 1
print('inject:', n, 'halaman')

g = pathlib.Path('docs/gudang.html')
if g.exists():
    t = g.read_text(encoding='utf-8')
    t = re.sub(r'<!--WZ_GUDANG-->.*?<!--/WZ_GUDANG-->\n?', '', t, flags=re.S)
    js = '<script>\n' + pathlib.Path('src/gudang.js').read_text(encoding='utf-8') + '\n</script>\n'
    t = t.replace('</body>', '<!--WZ_GUDANG-->\n' + js + '<!--/WZ_GUDANG-->\n</body>', 1)
    g.write_text(t, encoding='utf-8')
    print('inject: gudang.js')

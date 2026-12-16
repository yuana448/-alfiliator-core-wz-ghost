import hmac, hashlib, pathlib, re, sys, time, secrets
s = pathlib.Path('src/kunci.js').read_text(encoding='utf-8')
SEC = re.search(r"var DEF='([^']+)'", s).group(1)
MAST = re.search(r"DEFM='([^']+)'", s).group(1)
days = int(sys.argv[1]) if len(sys.argv) > 1 else 30
D = '--d' in sys.argv
def dj(x):
    h = 5381
    for ch in x: h = ((h << 5) + h + ord(ch)) & 0xFFFFFFFF
    return '%08X' % h
def b36(n):
    d = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'; o = ''
    while n: n, r = divmod(n, 36); o = d[r] + o
    return o
i = secrets.token_hex(2).upper()
exp = int(time.time() + days * 86400)
p = 'WZ-%s.%s.P' % (i, b36(exp))
sg = dj(SEC + p) if D else hmac.new(SEC.encode(), p.encode(), hashlib.sha256).hexdigest()[:14].upper()
print('SIDIK :', dj(SEC)[:8])
print('INDUK :', MAST)
print('KUNCI :', p + '-' + ('D' if D else 'H') + sg + dj(p + sg)[:2])
print('SAMPAI:', time.strftime('%Y-%m-%d %H:%M', time.localtime(exp)))

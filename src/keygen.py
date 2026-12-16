import hmac, hashlib, pathlib, re, sys, time, secrets
s = pathlib.Path('src/kunci.js').read_text(encoding='utf-8')
SEC = re.search(r"var DEF='([^']+)'", s).group(1)
MAST = re.search(r"DEFM='([^']+)'", s).group(1)
days = int(sys.argv[1]) if len(sys.argv) > 1 else 30
id_ = secrets.token_hex(2).upper()
exp = int((time.time() + days * 86400))
p = 'WZ-%s.%s' % (id_, __import__('numpy').base_repr(exp, 36) if False else _b36(exp)) if False else None
def b36(n):
    d = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'; o = ''
    while n: n, r = divmod(n, 36); o = d[r] + o
    return o
payload = 'WZ-%s.%s' % (id_, b36(exp))
sig = hmac.new(SEC.encode(), payload.encode(), hashlib.sha256).hexdigest()[:14].upper()
print('PERINGATAN: bila kamu pernah menekan Rotasi/Reset di peramban, jalankan Reset dulu — kunci ini mengikuti nilai di berkas.')
print('INDUK :', MAST)
print('KUNCI :', payload + '-H' + sig)
print('BERLAKU SAMPAI:', time.strftime('%Y-%m-%d %H:%M', time.localtime(exp)))

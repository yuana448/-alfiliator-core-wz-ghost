import zlib, struct, math, sys, os

def dist(p, a, b):
    px, py = p; ax, ay = a; bx, by = b
    dx, dy = bx - ax, by - ay
    if dx == 0 and dy == 0:
        return math.hypot(px - ax, py - ay)
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))

def png(path, size):
    bg = (4, 7, 10, 255)
    fg = (74, 222, 128, 255)
    cx = cy = size / 2.0
    R = size * 0.30
    sw = max(2.0, size * 0.042)
    pts = [(cx + R * math.cos(math.radians(90 + 60 * i)),
            cy + R * math.sin(math.radians(90 + 60 * i))) for i in range(6)]
    ring = R * 0.40
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            px = bg
            d = min(dist((x, y), pts[i], pts[(i + 1) % 6]) for i in range(6))
            if d < sw:
                px = fg
            dc = math.hypot(x - cx, y - cy)
            if abs(dc - ring) < sw * 0.85:
                px = fg
            row += bytes(px)
        rows.append(bytes(row))
    raw = b''.join(rows)

    def chunk(t, data):
        return struct.pack('>I', len(data)) + t + data + struct.pack('>I', zlib.crc32(t + data) & 0xffffffff)

    out = b'\x89PNG\r\n\x1a\n'
    out += chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    out += chunk(b'IDAT', zlib.compress(raw, 9))
    out += chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(out)

d = sys.argv[1] if len(sys.argv) > 1 else 'docs'
os.makedirs(d, exist_ok=True)
for s in (192, 512):
    png(os.path.join(d, 'icon-%d.png' % s), s)
    print('icon-%d.png' % s)

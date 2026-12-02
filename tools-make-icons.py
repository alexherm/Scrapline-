"""The app icons, from the same geometry as the logo in the game."""
from PIL import Image, ImageDraw
import math

def hexpts(cx, cy, r):
    return [(cx + math.cos(i/6*math.tau)*r, cy + math.sin(i/6*math.tau)*r)
            for i in range(6)]

def lerp(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(round(a[i] + (b[i]-a[i])*t) for i in range(3))

def vgrad(S, stops):
    """a vertical ramp, as an opaque RGBA image"""
    g = Image.new('RGBA', (S, S))
    d = ImageDraw.Draw(g)
    for y in range(S):
        t = y/(S-1)
        for i in range(len(stops)-1):
            a, ca = stops[i]; b, cb = stops[i+1]
            if a <= t <= b:
                d.line([(0,y),(S,y)], fill=lerp(ca, cb, (t-a)/max(1e-6, b-a))+(255,))
                break
        else:
            d.line([(0,y),(S,y)], fill=stops[-1][1]+(255,))
    return g

def dgrad(S, stops):
    """the same ramp, running corner to corner"""
    g = Image.new('RGBA', (S, S))
    px = g.load()
    for y in range(S):
        for x in range(0, S, 2):
            t = (x + y)/(2*S-2)
            c = None
            for i in range(len(stops)-1):
                a, ca = stops[i]; b, cb = stops[i+1]
                if a <= t <= b:
                    c = lerp(ca, cb, (t-a)/max(1e-6, b-a)); break
            if c is None: c = stops[-1][1]
            px[x, y] = c + (255,)
            if x+1 < S: px[x+1, y] = c + (255,)
    return g

def clipped(layer, shape_pts, S):
    m = Image.new('L', (S, S), 0)
    ImageDraw.Draw(m).polygon(shape_pts, fill=255)
    out = Image.new('RGBA', (S, S), (0,0,0,0))
    out.paste(layer, (0,0), m)
    return out

# the S, mitred: every segment is a quad, every joint a square patch
S_PTS = [(168,78),(92,78),(76,94),(76,110),(92,126),(150,126),
         (162,138),(162,154),(148,168),(72,168)]

def stroke_mask(S, pts, w):
    m = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(m)
    for (x1,y1),(x2,y2) in zip(pts, pts[1:]):
        dx, dy = x2-x1, y2-y1
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy/L*w/2, dx/L*w/2
        d.polygon([(x1+nx,y1+ny),(x2+nx,y2+ny),(x2-nx,y2-ny),(x1-nx,y1-ny)], fill=255)
    for (x,y) in pts:                      # square the corners
        d.rectangle([x-w/2, y-w/2, x+w/2, y+w/2], fill=255)
    return m

def draw_icon(size, pad=0.0):
    S = size*4
    img = Image.new('RGBA', (S,S), (0,0,0,0))
    d = ImageDraw.Draw(img)
    c, R = S/2, S*0.47*(1-pad)
    hx = hexpts(c, c, R)

    # the plate
    img.alpha_composite(clipped(
        vgrad(S, [(0.0,(0x3b,0x3a,0x36)), (0.52,(0x26,0x25,0x1f)), (1.0,(0x15,0x13,0x0f))]),
        hx, S))

    # the shear, clipped to the plate
    sh = Image.new('RGBA', (S,S), (0,0,0,0))
    sd = ImageDraw.Draw(sh)
    sd.polygon([(-S,S*0.80),(S*2,S*0.395),(S*2,S*0.465),(-S,S*0.87)], fill=(0,0,0,120))
    sd.polygon([(-S,S*0.793),(S*2,S*0.388),(S*2,S*0.404),(-S,S*0.809)],
               fill=(0xff,0xd2,0x3f,80))
    img.alpha_composite(clipped(sh, hx, S))

    # the S
    def sc(p): return (c + (p[0]-120)/240*2*R*0.97, c + (p[1]-120)/240*2*R*0.97)
    pts = [sc(p) for p in S_PTS]
    w = 2*R*0.97*(22/240)
    sm = stroke_mask(S, [(x, y+S*0.015) for (x,y) in pts], w*1.20)
    img.paste(Image.new('RGBA', (S,S), (0x0c,0x0b,0x09,200)), (0,0), sm)
    steel = dgrad(S, [(0.0,(0xff,0xd2,0x3f)), (0.46,(0xff,0x9a,0x2f)), (1.0,(0xd4,0x54,0x1f))])
    img.paste(steel, (0,0), stroke_mask(S, pts, w))
    hi = stroke_mask(S, [(x-S*0.006, y-S*0.010) for (x,y) in pts], w)
    inner = stroke_mask(S, pts, w*0.90)
    hi = Image.composite(hi, Image.new('L',(S,S),0),
                         inner.point(lambda v: 255-v))
    img.paste(Image.new('RGBA', (S,S), (0xff,0xf3,0xcf,70)), (0,0), hi)

    # the plate edge and its rivets
    d.line(hx+[hx[0]], fill=(0x0c,0x0b,0x09,255), width=int(S*0.036), joint='curve')
    d.line(hx+[hx[0]], fill=(0x6b,0x66,0x55,255), width=int(S*0.009), joint='curve')
    for (x,y) in hexpts(c, c, R*0.835):
        r1 = S*0.026
        d.ellipse([x-r1,y-r1,x+r1,y+r1], fill=(0x17,0x15,0x0f,255))
        r2 = S*0.013
        d.ellipse([x-r2,y-r2-S*0.005,x+r2,y+r2-S*0.005], fill=(0x8a,0x84,0x70,255))
    return img.resize((size,size), Image.LANCZOS)

out = '/mnt/user-data/outputs/scrapline-src/src/'
draw_icon(192).save(out+'icon-192.png')
draw_icon(512).save(out+'icon-512.png')
ap = Image.new('RGB', (180,180), (0x15,0x13,0x0f))
ic = draw_icon(180, 0.07); ap.paste(ic, (0,0), ic); ap.save(out+'icon-180.png')
print('icons written')

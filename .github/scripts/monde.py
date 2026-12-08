# Lädt Karten für Monde und Zwergplaneten (NASA/JPL/USGS, gemeinfrei) und bringt sie
# in die gleiche Form wie die anderen Planetenbilder (Rechteck-Karte, 2:1).
import io, math, os, sys, urllib.request
from PIL import Image, ImageOps

QUELLEN = {
    "io": ["https://maps.jpl.nasa.gov/tmaps/pix/jup1vss2.jpg"],
    "europa": ["https://maps.jpl.nasa.gov/tmaps/pix/jup2vss2.jpg"],
    "ganymed": ["https://maps.jpl.nasa.gov/tmaps/pix/jup3vss2.jpg"],
    "kallisto": ["https://maps.jpl.nasa.gov/tmaps/pix/jup4vss2.jpg"],
    "pluto": ["https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia11/pia11707/PIA11707.jpg",
              "https://images-assets.nasa.gov/image/PIA11707/PIA11707~large.jpg"],
    "ceres": ["https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia20/pia20354/PIA20354.jpg"],
}

def laden(urls):
    for u in urls:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
            data = urllib.request.urlopen(req, timeout=120).read()
            im = Image.open(io.BytesIO(data)); im.load()
            print("OK", u, im.size, im.mode); return im.convert("RGB")
        except Exception as e:
            print("FEHLER", u, e)
    return None

def mercator_zu_rechteck(im, W=2048):
    w, h = im.size
    ymax = math.pi * h / w                      # Mercator-Höhe bei voller Breite = 360°
    phimax = 2 * math.atan(math.exp(ymax)) - math.pi / 2
    print("Mercator bis ±%.1f°" % math.degrees(phimax))
    H = W // 2
    src = im.resize((W, int(h * W / w)), Image.LANCZOS); sh = src.size[1]
    out = Image.new("RGB", (W, H))
    for j in range(H):
        phi = math.pi / 2 - (j + .5) / H * math.pi
        phi = max(-phimax, min(phimax, phi))
        y = math.log(math.tan(math.pi / 4 + phi / 2))
        sy = int((ymax - y) / (2 * ymax) * (sh - 1))
        out.paste(src.crop((0, sy, W, sy + 1)), (0, j))
    return out

os.makedirs("tex", exist_ok=True)
for name, urls in QUELLEN.items():
    ziel = "tex/%s.jpg" % name
    if os.path.exists(ziel) and os.path.getsize(ziel) > 0:
        print("schon da", ziel); continue
    im = laden(urls)
    if im is None: continue
    if name == "ceres":
        im = mercator_zu_rechteck(im)
        g = ImageOps.grayscale(im)                # Ceres ist dunkelgrau; Farbergänzung entfernen
        im = ImageOps.colorize(g, (18, 17, 16), (215, 208, 198))
    if im.size[0] > 2048:
        im = im.resize((2048, 1024), Image.LANCZOS)
    im.save(ziel, quality=88)
    print("gespeichert", ziel, im.size)

"""
Generates uniform 640x400 WebP textures for all 10 certificates into
public/textures/certs/ so every certificate renders crisply inside the
3D transparent glassmorphism gallery cards.
"""
import os
from PIL import Image

WEB_ROOT = r"e:\nomanqadri-porfolio\web"
OUT_DIR = os.path.join(WEB_ROOT, "public", "textures", "certs")
os.makedirs(OUT_DIR, exist_ok=True)

certs = [
    ("ijsat-11585", "public/assets/research/ijsat-11585-certificate.jpg"),
    ("mern-pwskills", "public/assets/cert9.jpg"),
    ("nodejs-pwskills", "public/assets/cert8.jpeg"),
    ("python-foundations", "public/assets/cert3.webp"),
    ("java-programming", "public/assets/cert1.webp"),
    ("manual-testing", "public/assets/cert12.png"),
    ("selenium-automation", "public/assets/cert11.png"),
    ("spreadsheet-advanced", "public/assets/cert2.webp"),
    ("salesforce-dev", "public/assets/cert4.webp"),
    ("cisco-networking", "public/assets/cert5.webp"),
]

TW, TH = 640, 400
for cid, rel in certs:
    src = os.path.join(WEB_ROOT, rel)
    if not os.path.exists(src):
        print("MISSING:", src)
        continue
    im = Image.open(src).convert("RGB")
    # Fit certificate cleanly on dark charcoal mat so no certificate borders are cropped off
    canvas = Image.new("RGB", (TW, TH), (16, 17, 22))
    im.thumbnail((TW - 24, TH - 24), Image.LANCZOS)
    ox = (TW - im.width) // 2
    oy = (TH - im.height) // 2
    canvas.paste(im, (ox, oy))
    out = os.path.join(OUT_DIR, f"{cid}.webp")
    canvas.save(out, "WEBP", quality=82, method=5)
    print(f"OK {cid}.webp ({os.path.getsize(out):,} bytes)")

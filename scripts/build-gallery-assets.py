"""
Generates:
1. Crisp 640x400 WebP textures for all 17 projects + IJSAT research certificate
   into public/textures/gallery/ so the 3D circular ring & curved cylindrical
   gallery display every real project cleanly with tiny payload (~15-35 KB each).
2. A 32-frame (8x4) RGBA WebP 360-degree turntable sprite sheet of the real
   transparent full-body video frames (16 real 0..174.5 deg + 16 mirrored
   185.5..360 deg), tightly cropped to the standing figure, saved at
   public/textures/avatar_360_sheet.webp (~250 KB, works in ALL browsers).
"""
import os
import glob
import numpy as np
from PIL import Image

WEB_ROOT = r"e:\nomanqadri-porfolio\web"
FRAMES_DIR = r"C:\Users\mohd.noman qadri\.gemini\antigravity\brain\9910c587-a2ca-4321-9ee0-dd8ade8bf0aa\scratch\frames_360"
GALLERY_DIR = os.path.join(WEB_ROOT, "public", "textures", "gallery")
os.makedirs(GALLERY_DIR, exist_ok=True)

# 1. All project thumbnails + research certificate -> uniform 640x400 WebP
sources = [
    ("hamaal-apps", "public/assets/projects/hamaal-apps.webp"),
    ("pj-bite", "public/assets/projects/pjbite.png"),
    ("love-and-parampara", "public/assets/projects/loveandparampara.png"),
    ("alanxa-ai", "public/assets/thumbnails/alanxa-ai.jpg"),
    ("aadhaar-analytics-platform", "public/assets/thumbnails/adhhar analtics platform.jpg"),
    ("github-bug-detection", "public/assets/thumbnails/github-bug-detection.jpg"),
    ("job-hunter", "public/assets/thumbnails/jobhunter.jpg"),
    ("tej-civils-edtech", "public/assets/thumbnails/tejcivislras.jpeg"),
    ("ssd-international", "public/assets/thumbnails/ssd1.jpg"),
    ("mumtaz-studio", "public/assets/thumbnails/mumtaz1.jpg"),
    ("vcx-mart", "public/assets/thumbnails/vcxmart.jpg"),
    ("three60onwards", "public/assets/thumbnails/three1.jpg"),
    ("blog-website", "public/assets/thumbnails/blog1.jpg"),
    ("learning-management-system", "public/assets/thumbnails/lms.jpg"),
    ("car-rental", "public/assets/thumbnails/Easycar.jpg"),
    ("gym-landing-page", "public/assets/thumbnails/gym1.jpg"),
    ("personal-portfolio-v1", "public/assets/thumbnails/p1.jpg"),
    ("ijsat-research", "public/assets/research/ijsat-11585-certificate.jpg"),
]

TW, TH = 640, 400
for slug, rel in sources:
    src = os.path.join(WEB_ROOT, rel)
    if not os.path.exists(src):
        print("MISSING:", src)
        continue
    im = Image.open(src).convert("RGB")
    # Cover-crop keeping top bias for web screenshots
    sw, sh = im.size
    target_ratio = TW / TH
    cur_ratio = sw / sh
    if cur_ratio > target_ratio:
        new_w = int(sh * target_ratio)
        left = (sw - new_w) // 2
        im = im.crop((left, 0, left + new_w, sh))
    else:
        new_h = int(sw / target_ratio)
        top = min(int((sh - new_h) * 0.15), sh - new_h)
        im = im.crop((0, top, sw, top + new_h))
    im = im.resize((TW, TH), Image.LANCZOS)
    out = os.path.join(GALLERY_DIR, f"{slug}.webp")
    im.save(out, "WEBP", quality=80, method=5)
print(f"Generated {len(sources)} gallery WebP textures in {GALLERY_DIR}")

# 2. Build 32-frame 360° transparent standing avatar sprite sheet (8 cols x 4 rows)
frame_files = sorted(glob.glob(os.path.join(FRAMES_DIR, "frame_*.png")))[:72]
if len(frame_files) == 72:
    # Estimate smooth yaw angles from chest width so frames are evenly spaced in degrees
    widths = []
    for f in frame_files:
        a = np.array(Image.open(f))[:, :, 3] > 128
        xs = np.where(a[380:500, :])[1]
        widths.append(float(np.ptp(xs)))
    widths = np.array(widths)
    idx_90 = int(np.argmin(widths))
    a_f, a_b, b = widths[0] / 2.0, widths[-1] / 2.0, widths[idx_90] / 2.0
    angles = np.zeros(72)
    for i in range(idx_90 + 1):
        r = np.clip(((widths[i] / 2.0) ** 2 - b ** 2) / max(1e-6, a_f ** 2 - b ** 2), 0.0, 1.0)
        angles[i] = np.degrees(np.arccos(np.sqrt(r)))
    angles[: idx_90 + 1] = np.maximum.accumulate(angles[: idx_90 + 1])
    angles[idx_90] = 90.0
    for i in range(idx_90 + 1, 72):
        r = np.clip(((widths[i] / 2.0) ** 2 - b ** 2) / max(1e-6, a_b ** 2 - b ** 2), 0.0, 1.0)
        angles[i] = 180.0 - np.degrees(np.arccos(np.sqrt(r)))
    angles[idx_90:] = np.maximum.accumulate(angles[idx_90:])

    # Sample 17 angles 0..180 deg (indices 0..16), then mirror indices 15..1 for 191..348 deg -> 32 frames total!
    real_targets = np.linspace(0.0, 174.5, 17)
    real_idxs = [int(np.argmin(np.abs(angles - t))) for t in real_targets]
    # Sequence of (frame_index, mirrored)
    seq = [(idx, False) for idx in real_idxs] + [(real_idxs[k], True) for k in range(15, 0, -1)]
    assert len(seq) == 32

    # Tight uniform crop window around the standing person: x=[162..562] (w=400), y=[135..1135] (h=1000) -> 2:5 aspect
    # Tile size: 256 x 512 (8x4 = 2048 x 2048 power-of-two WebGL texture!)
    COLS, ROWS = 8, 4
    CELL_W, CELL_H = 256, 512
    sheet = Image.new("RGBA", (COLS * CELL_W, ROWS * CELL_H), (0, 0, 0, 0))
    crop_box = (112, 130, 612, 1130)  # 500 x 1000 (exact 1:2 aspect matching 256 x 512!)

    for k, (fidx, mir) in enumerate(seq):
        im = Image.open(frame_files[fidx]).convert("RGBA")
        # Clean stray single-pixel alpha noise outside central person
        arr = np.array(im)
        arr[arr[:, :, 3] < 24] = 0
        # Zero out RGB where alpha == 0 to avoid dark/white fringe during mipmapping
        arr[arr[:, :, 3] == 0, :3] = 0
        im = Image.fromarray(arr)
        cropped = im.crop(crop_box)
        if mir:
            cropped = cropped.transpose(Image.FLIP_LEFT_RIGHT)
        tile = cropped.resize((CELL_W, CELL_H), Image.LANCZOS)
        c, r = k % COLS, k // COLS
        sheet.paste(tile, (c * CELL_W, r * CELL_H))

    out_sheet = os.path.join(WEB_ROOT, "public", "textures", "avatar_360_sheet.webp")
    sheet.save(out_sheet, "WEBP", quality=84, method=5)
    print(f"Saved 32-frame 360° avatar sprite sheet: {out_sheet} ({os.path.getsize(out_sheet):,} bytes)")
else:
    print("WARNING: frames_360 not found, skipping sprite sheet")

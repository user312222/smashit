"""
Generates all required Expo/Play Store image assets:
  - icon.png            1024x1024  (iOS + Expo icon)
  - adaptive-icon.png  1024x1024  (Android adaptive foreground)
  - splash-icon.png     200x200   (centered splash logo)
  - favicon.png           64x64   (web)
  - feature-graphic.png 1024x500  (Play Store banner)
"""

from PIL import Image, ImageDraw, ImageFont
import os, math

ASSETS = os.path.join(os.path.dirname(__file__), '..', 'assets')
os.makedirs(ASSETS, exist_ok=True)

# ── palette ───────────────────────────────────────────────────────────────
BG        = (10,  10,  15)      # #0A0A0F
SURFACE   = (28,  28,  38)      # #1C1C26
ORANGE    = (255, 107, 53)      # #FF6B35
RED       = (239, 68,  68)      # #EF4444
GOLD      = (255, 215, 0)       # #FFD700
WHITE     = (255, 255, 255)


def radial_gradient(draw, cx, cy, r_max, center_col, edge_col):
    for r in range(r_max, 0, -1):
        t   = r / r_max
        col = tuple(int(edge_col[i] * t + center_col[i] * (1 - t)) for i in range(3))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)


def draw_lightning(draw, cx, cy, size, color, width=6):
    """Simple ⚡ bolt as a polygon."""
    s = size
    pts = [
        (cx + s * 0.10, cy - s * 0.50),
        (cx - s * 0.05, cy - s * 0.02),
        (cx + s * 0.18, cy - s * 0.02),
        (cx - s * 0.10, cy + s * 0.50),
        (cx + s * 0.05, cy + s * 0.05),
        (cx - s * 0.18, cy + s * 0.05),
    ]
    draw.polygon(pts, fill=color)
    # white shine on top
    shine = [(x - s*0.03, y - s*0.03) for x, y in pts[:3]]
    draw.polygon(shine, fill=(255, 255, 255, 80))


def make_icon(size=1024, bg=BG, for_adaptive=False):
    img  = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx, cy = size // 2, size // 2
    r      = size // 2

    if for_adaptive:
        # Adaptive icon: flat bg, foreground only (system clips to circle/squircle)
        draw.rectangle([0, 0, size, size], fill=SURFACE)
    else:
        # Rounded rect background
        corner = size // 6
        draw.rounded_rectangle([0, 0, size, size], radius=corner, fill=BG)
        # subtle radial glow
        glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        gd   = ImageDraw.Draw(glow)
        for r2 in range(r, 0, -4):
            alpha = int(60 * (1 - r2 / r))
            gd.ellipse([cx - r2, cy - r2, cx + r2, cy + r2],
                       fill=(255, 107, 53, alpha))
        img = Image.alpha_composite(img, glow)
        draw = ImageDraw.Draw(img)

    # ── hammer icon ─────────────────────────────────────────────────────
    s = size * 0.28

    # Hammer head
    hx, hy = cx - s * 0.15, cy - s * 0.20
    hw, hh = s * 1.1, s * 0.55
    draw.rounded_rectangle(
        [hx - hw/2, hy - hh/2, hx + hw/2, hy + hh/2],
        radius=int(hh * 0.22),
        fill=ORANGE,
    )
    # hammer head shine
    draw.rounded_rectangle(
        [hx - hw/2 + hh*0.1, hy - hh/2 + hh*0.1,
         hx + hw/2 - hh*0.6, hy + hh/2 - hh*0.6],
        radius=int(hh * 0.15),
        fill=(255, 160, 100),
    )

    # Handle
    hnd_w = s * 0.18
    hnd_h = s * 0.90
    hnd_x = cx + s * 0.08
    hnd_y = cy + s * 0.20
    draw.rounded_rectangle(
        [hnd_x - hnd_w/2, hnd_y - hnd_h/2,
         hnd_x + hnd_w/2, hnd_y + hnd_h/2],
        radius=int(hnd_w * 0.4),
        fill=(180, 100, 40),
    )
    # handle shine (only if large enough)
    shine_x0 = hnd_x - hnd_w/2 + 4
    shine_x1 = hnd_x - hnd_w/6
    shine_y0 = hnd_y - hnd_h/2 + 4
    shine_y1 = hnd_y + hnd_h/2 - hnd_h*0.3
    if shine_x1 > shine_x0 + 2 and shine_y1 > shine_y0 + 2:
        draw.rounded_rectangle(
            [shine_x0, shine_y0, shine_x1, shine_y1],
            radius=4, fill=(220, 140, 70),
        )

    # Impact sparks (small circles)
    spark_positions = [
        (cx - s*0.65, cy - s*0.50),
        (cx - s*0.80, cy - s*0.20),
        (cx - s*0.55, cy - s*0.70),
    ]
    for (sx, sy) in spark_positions:
        sr = int(s * 0.07)
        draw.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=GOLD)

    # Crack lines at bottom
    crack_y = int(cy + s * 0.55)
    for i, (x1, x2, dy) in enumerate([
        (int(cx - s*0.5), int(cx + s*0.2), 10),
        (int(cx - s*0.1), int(cx + s*0.6), -8),
        (int(cx - s*0.3), int(cx + s*0.1), 5),
    ]):
        draw.line([(x1, crack_y), (x2, crack_y + dy)],
                  fill=(255, 80, 80), width=max(2, size // 200))

    return img


def make_splash(size=(200, 200)):
    img  = Image.new('RGBA', size, BG)
    draw = ImageDraw.Draw(img)
    cx, cy = size[0] // 2, size[1] // 2
    s = min(size) * 0.30

    # Simple hammer silhouette (smaller version)
    hw, hh = s * 1.1, s * 0.55
    hx = cx - s * 0.15
    hy = cy - s * 0.20
    draw.rounded_rectangle(
        [hx - hw/2, hy - hh/2, hx + hw/2, hy + hh/2],
        radius=int(hh * 0.22), fill=ORANGE)

    hnd_w, hnd_h = s * 0.18, s * 0.90
    hnd_x = cx + s * 0.08
    hnd_y = cy + s * 0.20
    draw.rounded_rectangle(
        [hnd_x - hnd_w/2, hnd_y - hnd_h/2,
         hnd_x + hnd_w/2, hnd_y + hnd_h/2],
        radius=int(hnd_w * 0.4), fill=(180, 100, 40))

    return img


def make_feature_graphic(w=1024, h=500):
    img  = Image.new('RGB', (w, h), BG)
    draw = ImageDraw.Draw(img)

    # Background gradient lines
    for i in range(0, w, 40):
        alpha = int(15 * abs(math.sin(i / 80)))
        draw.line([(i, 0), (i + h, h)], fill=(255, 107, 53), width=1)

    # Central glow
    glow = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    gd   = ImageDraw.Draw(glow)
    for r in range(220, 0, -4):
        a = int(50 * (1 - r / 220))
        gd.ellipse([w//2 - r, h//2 - r, w//2 + r, h//2 + r],
                   fill=(255, 107, 53, a))
    img = Image.alpha_composite(img.convert('RGBA'), glow).convert('RGB')
    draw = ImageDraw.Draw(img)

    # Icon (left side)
    icon_size = 280
    icon      = make_icon(icon_size)
    img.paste(icon, (int(w * 0.08), (h - icon_size) // 2), icon)

    # Title text
    try:
        font_big  = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 72)
        font_sub  = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 28)
    except Exception:
        font_big  = ImageFont.load_default()
        font_sub  = font_big

    tx = int(w * 0.42)
    draw.text((tx, int(h * 0.28)), 'SMASH IT!', fill=ORANGE, font=font_big)
    draw.text((tx, int(h * 0.55)), 'Stresi at, eşyaları kır!', fill=(200, 200, 200), font=font_sub)
    draw.text((tx, int(h * 0.68)), 'Rütbe atla, daha büyük hedefler aç.', fill=(150, 150, 150), font=font_sub)

    return img


# ── generate all ─────────────────────────────────────────────────────────
print("Generating icon.png (1024x1024)...")
make_icon(1024).save(os.path.join(ASSETS, 'icon.png'))

print("Generating adaptive-icon.png (1024x1024)...")
make_icon(1024, for_adaptive=True).save(os.path.join(ASSETS, 'adaptive-icon.png'))

print("Generating splash-icon.png (200x200)...")
make_splash().save(os.path.join(ASSETS, 'splash-icon.png'))

print("Generating favicon.png (64x64)...")
make_icon(64).save(os.path.join(ASSETS, 'favicon.png'))

print("Generating feature-graphic.png (1024x500)...")
make_feature_graphic().save(os.path.join(ASSETS, 'feature-graphic.png'))

print("\nAll assets generated successfully!")
print(f"  -> {ASSETS}/")
for f in ['icon.png','adaptive-icon.png','splash-icon.png','favicon.png','feature-graphic.png']:
    path = os.path.join(ASSETS, f)
    size = os.path.getsize(path)
    print(f"     {f:<30} {size//1024} KB")

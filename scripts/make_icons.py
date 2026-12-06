"""Generate PWA icons (light glass style, dumbbell glyph). Run: python -I scripts/make_icons.py"""
import os

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PUB = os.path.join(ROOT, "public")


def icon(size: int, maskable: bool = False, rounded: bool = True) -> Image.Image:
    S = size * 4  # supersample
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    # gradient background
    bg = Image.new("RGBA", (S, S))
    top, bot = (90, 170, 255), (10, 110, 240)
    for y in range(S):
        t = y / S
        c = tuple(int(top[i] * (1 - t) + bot[i] * t) for i in range(3)) + (255,)
        ImageDraw.Draw(bg).line([(0, y), (S, y)], fill=c)
    # soft highlight blob
    hl = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(hl).ellipse([-S * 0.2, -S * 0.45, S * 1.1, S * 0.45], fill=(255, 255, 255, 70))
    bg = Image.alpha_composite(bg, hl.filter(ImageFilter.GaussianBlur(S * 0.05)))

    mask = Image.new("L", (S, S), 0)
    if rounded and not maskable:
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.225), fill=255)
    else:
        mask.paste(255, [0, 0, S, S])
    img.paste(bg, (0, 0), mask)

    # dumbbell glyph (white)
    d = ImageDraw.Draw(img)
    scale = 0.56 if maskable else 0.68
    cx, cy = S / 2, S / 2
    u = S * scale / 20  # unit
    white = (255, 255, 255, 255)
    r = u * 0.9
    d.rounded_rectangle([cx - 6 * u, cy - 0.9 * u, cx + 6 * u, cy + 0.9 * u], radius=r, fill=white)  # bar
    for sx in (-1, 1):
        d.rounded_rectangle([cx + sx * 6.8 * u - 1.6 * u, cy - 5 * u, cx + sx * 6.8 * u + 1.6 * u, cy + 5 * u], radius=r * 1.2, fill=white)
        d.rounded_rectangle([cx + sx * 9.6 * u - 1.1 * u, cy - 3.2 * u, cx + sx * 9.6 * u + 1.1 * u, cy + 3.2 * u], radius=r, fill=white)
    return img.resize((size, size), Image.LANCZOS)


icon(192).save(os.path.join(PUB, "icon-192.png"))
icon(512).save(os.path.join(PUB, "icon-512.png"))
icon(512, maskable=True).save(os.path.join(PUB, "icon-maskable-512.png"))
# apple touch icon: square, iOS rounds it itself
icon(180, rounded=False).convert("RGB").save(os.path.join(PUB, "apple-icon.png"))
print("icons written")

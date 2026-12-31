"""Generate ZAA'DS green Swiss geometric brand mark, Apple Touch Icon, favicons, and WhatsApp OG banner."""
from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "website" / "frontend" / "public"
APP_DIR = ROOT / "website" / "frontend" / "src" / "app"
DOCS_ASSETS = ROOT / "docs" / "assets"

# Clean 3-part Swiss precision mitered Z on 64x64 grid
# Bounding box [13.5..50.5] x [13.5..50.5], 45-degree parallel miter cuts
# Diagonal ribbon: x + y in [58.5, 69.5], clipped cleanly to [13.5, 50.5]
# Miter gap: 2.8px -> top bar right edge along x + y = 55.7
TOP_BAR = [(13.5, 13.5), (42.2, 13.5), (33.7, 22.0), (13.5, 22.0)]
BOT_BAR = [(64.0 - x, 64.0 - y) for (x, y) in TOP_BAR]
DIAG_BAR = [(45.0, 13.5), (50.5, 13.5), (50.5, 19.0), (19.0, 50.5), (13.5, 50.5), (13.5, 45.0)]

# Slightly inset geometry for full-bleed Apple Touch Icon (gives Apple's squircle mask breathing room)
def _inset_pts(pts: list[tuple[float, float]], factor: float = 0.88) -> list[tuple[float, float]]:
    return [(32.0 + (x - 32.0) * factor, 32.0 + (y - 32.0) * factor) for (x, y) in pts]

LOGO_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="zaadsEmerald" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#258458"/>
      <stop offset="100%" stop-color="#134e34"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#zaadsEmerald)"/>
  <polygon points="13.5,13.5 42.2,13.5 33.7,22 13.5,22" fill="#92eab9"/>
  <polygon points="50.5,50.5 21.8,50.5 30.3,42 50.5,42" fill="#92eab9"/>
  <polygon points="45,13.5 50.5,13.5 50.5,19 19,50.5 13.5,50.5 13.5,45" fill="#ffffff"/>
</svg>
"""


def _make_diagonal_gradient(size: int, c0: tuple[int, int, int], c1: tuple[int, int, int]) -> Image.Image:
    grad = Image.new("RGBA", (size, size))
    px = grad.load()
    denom = max(1, (size - 1) * 2)
    for y in range(size):
        for x in range(size):
            t = (x + y) / denom
            r = int(c0[0] + (c1[0] - c0[0]) * t)
            g = int(c0[1] + (c1[1] - c0[1]) * t)
            b = int(c0[2] + (c1[2] - c0[2]) * t)
            px[x, y] = (r, g, b, 255)
    return grad


def render_logo_png(size: int, full_bleed: bool = False) -> Image.Image:
    ss = 4
    S = size * ss
    scale = S / 64.0
    grad = _make_diagonal_gradient(S, (37, 132, 88), (19, 78, 52))

    if full_bleed:
        img = grad
        top_pts = _inset_pts(TOP_BAR, 0.86)
        bot_pts = _inset_pts(BOT_BAR, 0.86)
        diag_pts = _inset_pts(DIAG_BAR, 0.86)
    else:
        img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        mask = Image.new("L", (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(14 * scale), fill=255)
        img.paste(grad, (0, 0), mask)
        top_pts, bot_pts, diag_pts = TOP_BAR, BOT_BAR, DIAG_BAR

    draw = ImageDraw.Draw(img)
    mint = (146, 234, 185, 255)
    white = (255, 255, 255, 255)
    draw.polygon([(x * scale, y * scale) for x, y in top_pts], fill=mint)
    draw.polygon([(x * scale, y * scale) for x, y in bot_pts], fill=mint)
    draw.polygon([(x * scale, y * scale) for x, y in diag_pts], fill=white)

    out = img.resize((size, size), Image.Resampling.LANCZOS)
    if full_bleed:
        return out.convert("RGB")
    return out


def _load_font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    fonts_dir = Path(r"C:\Windows\Fonts")
    for name in candidates:
        p = fonts_dir / name
        if p.exists():
            return ImageFont.truetype(str(p), size=size)
    return ImageFont.load_default()


def render_og_banner() -> Image.Image:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), (11, 17, 14))
    px = img.load()

    # Subtle radial emerald illumination on upper-left behind logo + vertical depth
    for y in range(H):
        for x in range(W):
            dx = (x - 240) / 520.0
            dy = (y - 260) / 420.0
            dist = (dx * dx + dy * dy) ** 0.5
            glow = max(0.0, 1.0 - dist) ** 2.2
            r = int(11 + 14 * glow)
            g = int(17 + 44 * glow)
            b = int(14 + 27 * glow)
            px[x, y] = (r, g, b)

    draw = ImageDraw.Draw(img, "RGBA")

    # Crisp architectural faint hairline grid (minimalist editorial style)
    grid_step = 60
    for gx in range(grid_step, W, grid_step):
        draw.line([(gx, 0), (gx, H)], fill=(255, 255, 255, 9), width=1)
    for gy in range(grid_step, H, grid_step):
        draw.line([(0, gy), (W, gy)], fill=(255, 255, 255, 9), width=1)

    # Outer architectural framing border (clean 1px hairline)
    draw.rectangle([28, 28, W - 29, H - 29], outline=(52, 168, 112, 55), width=1)

    # Left green vertical accent bar
    draw.rectangle([28, 28, 33, H - 29], fill=(37, 132, 88, 255))

    # Paste high-res brand mark cleanly
    logo = render_logo_png(176, full_bleed=False)
    img.paste(logo, (84, 118), logo)

    # Typography
    f_eyebrow = _load_font(["consolab.ttf", "CascadiaMono.ttf", "arialbd.ttf"], 20)
    f_brand = _load_font(["segoeuib.ttf", "arialbd.ttf"], 72)
    f_tagline = _load_font(["consolab.ttf", "CascadiaCode.ttf", "segoeuib.ttf"], 34)
    f_sub = _load_font(["segoeui.ttf", "arial.ttf"], 23)
    f_stat_num = _load_font(["segoeuib.ttf", "arialbd.ttf"], 32)
    f_stat_lbl = _load_font(["segoeui.ttf", "arial.ttf"], 16)
    f_footer = _load_font(["consola.ttf", "CascadiaMono.ttf", "arial.ttf"], 18)

    tx = 304
    draw.text((tx, 108), "ZAA'DS  //  FROM BEGINNER TO ADVANCED", font=f_eyebrow, fill=(104, 214, 156, 255))
    draw.text((tx, 144), "ZAA'DS", font=f_brand, fill=(248, 252, 249, 255))
    draw.text((tx, 232), "> Larp It Till You Learn It", font=f_tagline, fill=(146, 234, 185, 255))
    draw.text(
        (tx, 290),
        "Open Source Data Science, SQL, Big Data, Tabular ML, CV, DL, LLM & MLOps",
        font=f_sub,
        fill=(188, 204, 196, 255),
    )

    # Architectural horizontal divider above stats
    y_div = 382
    draw.line([(84, y_div), (W - 84, y_div)], fill=(255, 255, 255, 26), width=1)

    stats = [
        ("57 Weeks", "Structured Curriculum"),
        ("45 Notebooks", "Interactive Python & GPU"),
        ("470+ Quizzes", "Instant Auto Grading"),
        ("37 Datasets", "Tabular, PCD & 1.5M Big Data"),
    ]
    col_w = (W - 168) // 4
    for i, (num, lbl) in enumerate(stats):
        cx = 84 + i * col_w
        if i > 0:
            draw.line([(cx - 20, y_div + 24), (cx - 20, y_div + 114)], fill=(255, 255, 255, 22), width=1)
        draw.text((cx, y_div + 30), num, font=f_stat_num, fill=(246, 251, 248, 255))
        draw.text((cx, y_div + 76), lbl, font=f_stat_lbl, fill=(154, 174, 164, 255))

    # Footer bar
    y_foot = 532
    draw.line([(84, y_foot), (W - 84, y_foot)], fill=(255, 255, 255, 20), width=1)
    draw.text(
        (84, y_foot + 24),
        "zaa-ds.vercel.app   |   github.com/gauzamf22/ZAA-DS   |   MIT License",
        font=f_footer,
        fill=(136, 168, 150, 255),
    )
    draw.text(
        (W - 306, y_foot + 24),
        "Railway HA + Docker + WASM",
        font=f_footer,
        fill=(104, 214, 156, 255),
    )

    return img


def main() -> None:
    # 1. Clean SVG logos
    (PUBLIC / "logo-zaads.svg").write_text(LOGO_SVG, encoding="utf-8")
    (PUBLIC / "icon.svg").write_text(LOGO_SVG, encoding="utf-8")

    # 2. High-res 512x512 icon (rounded squircle RGBA)
    icon_512 = render_logo_png(512, full_bleed=False)
    icon_512.save(PUBLIC / "icon-512.png", format="PNG", optimize=True)
    icon_512.save(APP_DIR / "icon.png", format="PNG", optimize=True)

    # 3. Full-bleed opaque 180x180 Apple Touch Icon (zero transparent black-corner artifacts on iOS/macOS!)
    apple_180 = render_logo_png(180, full_bleed=True)
    apple_180.save(PUBLIC / "apple-touch-icon.png", format="PNG", optimize=True)
    apple_180.save(APP_DIR / "apple-icon.png", format="PNG", optimize=True)

    # 4. Crisp multi-size favicon.ico (16, 32, 48)
    fav_base = render_logo_png(64, full_bleed=False)
    fav_sizes = [(16, 16), (32, 32), (48, 48)]
    fav_base.save(PUBLIC / "favicon.ico", format="ICO", sizes=fav_sizes)
    fav_base.save(APP_DIR / "favicon.ico", format="ICO", sizes=fav_sizes)

    # 5. OpenGraph / WhatsApp Link Preview Banner (1200x630, optimized < 200 KB for instant WhatsApp preview)
    og = render_og_banner()
    og.save(PUBLIC / "og-banner.png", format="PNG", optimize=True)
    og.save(DOCS_ASSETS / "zaads-banner.png", format="PNG", optimize=True)

    for p in [
        PUBLIC / "logo-zaads.svg",
        PUBLIC / "icon.svg",
        PUBLIC / "icon-512.png",
        PUBLIC / "apple-touch-icon.png",
        PUBLIC / "favicon.ico",
        PUBLIC / "og-banner.png",
        APP_DIR / "icon.png",
        APP_DIR / "apple-icon.png",
        APP_DIR / "favicon.ico",
        DOCS_ASSETS / "zaads-banner.png",
    ]:
        print(f"BUILT {p.relative_to(ROOT)} ({p.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()

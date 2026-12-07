"""Cleanly remove the baked top-left play triangle from Revive Dental reel covers."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "src" / "raw-assets" / "portfolio-ai" / "_web-ready"

TARGETS = [
    (
        ROOT
        / "src"
        / "raw-assets"
        / "portfolio-ai"
        / "05-revive-dental"
        / "revive-dental-reel-cover-aligner-3d.png",
        OUT_DIR / "revive-dental-reel-cover-aligner-3d-clean.png",
    ),
    (
        ROOT
        / "src"
        / "raw-assets"
        / "portfolio-ai"
        / "05-revive-dental"
        / "revive-dental-reel-cover-dental-fear-us.png",
        OUT_DIR / "revive-dental-reel-cover-dental-fear-us-clean.png",
    ),
]

# Tight search window covering the top-left baked play icon (observed around x:81..163, y:72..166).
ROI_X0, ROI_Y0 = 55, 55
ROI_X1, ROI_Y1 = 185, 185


def _luma(rgb: tuple[int, int, int]) -> float:
    return (rgb[0] + rgb[1] + rgb[2]) / 3.0


def _bilinear_border_estimate(
    pixels, x: int, y: int, x0: int, y0: int, x1: int, y1: int
) -> tuple[float, float, float]:
    """Estimate smooth background color from the four clean ROI borders."""
    u = (x - x0) / (x1 - x0)
    v = (y - y0) / (y1 - y0)
    left = pixels[x0, y]
    right = pixels[x1, y]
    top = pixels[x, y0]
    bottom = pixels[x, y1]
    # Weight horizontal vs vertical interpolation inversely by distance to borders
    wx = min(u, 1.0 - u) + 1e-4
    wy = min(v, 1.0 - v) + 1e-4
    inv_x = 1.0 / wx
    inv_y = 1.0 / wy
    denom = inv_x + inv_y
    out = []
    for c in range(3):
        hx = (1.0 - u) * left[c] + u * right[c]
        vy = (1.0 - v) * top[c] + v * bottom[c]
        out.append((hx * inv_x + vy * inv_y) / denom)
    return (out[0], out[1], out[2])


def remove_top_left_play_triangle(src_path: Path, dst_path: Path) -> int:
    """Detect dark icon pixels inside the top-left ROI and harmonically inpaint them."""
    with Image.open(src_path) as raw:
        img = raw.convert("RGB")
        pixels = img.load()

        # 1. Detect pixels significantly darker than the clean interpolated background
        detected: set[tuple[int, int]] = set()
        for y in range(ROI_Y0 + 2, ROI_Y1 - 1):
            for x in range(ROI_X0 + 2, ROI_X1 - 1):
                bg = _bilinear_border_estimate(
                    pixels, x, y, ROI_X0, ROI_Y0, ROI_X1, ROI_Y1
                )
                if _luma(bg) - _luma(pixels[x, y]) > 4.0:
                    detected.add((x, y))

        if not detected:
            raise RuntimeError(f"No play triangle pixels detected in {src_path}")

        # 2. Dilate mask by 4px so anti-aliased edge halos are completely covered
        pad = 4
        mask: set[tuple[int, int]] = set()
        for cx, cy in detected:
            for dy in range(-pad, pad + 1):
                for dx in range(-pad, pad + 1):
                    if dx * dx + dy * dy <= pad * pad:
                        nx, ny = cx + dx, cy + dy
                        if ROI_X0 < nx < ROI_X1 and ROI_Y0 < ny < ROI_Y1:
                            mask.add((nx, ny))

        # 3. Initialize masked pixels with smooth border estimate, then solve Laplace equation
        #    via Gauss-Seidel relaxation so background gradients match seamlessly.
        grid: dict[tuple[int, int], list[float]] = {}
        for x in range(ROI_X0, ROI_X1 + 1):
            for y in range(ROI_Y0, ROI_Y1 + 1):
                if (x, y) in mask:
                    r, g, b = _bilinear_border_estimate(
                        pixels, x, y, ROI_X0, ROI_Y0, ROI_X1, ROI_Y1
                    )
                    grid[(x, y)] = [r, g, b]
                else:
                    r, g, b = pixels[x, y]
                    grid[(x, y)] = [float(r), float(g), float(b)]

        ordered_mask = sorted(mask, key=lambda pt: (pt[1], pt[0]))
        for _ in range(350):
            for x, y in ordered_mask:
                up = grid[(x, y - 1)]
                dn = grid[(x, y + 1)]
                lf = grid[(x - 1, y)]
                rt = grid[(x + 1, y)]
                cur = grid[(x, y)]
                cur[0] = 0.25 * (up[0] + dn[0] + lf[0] + rt[0])
                cur[1] = 0.25 * (up[1] + dn[1] + lf[1] + rt[1])
                cur[2] = 0.25 * (up[2] + dn[2] + lf[2] + rt[2])

        for x, y in ordered_mask:
            r, g, b = grid[(x, y)]
            pixels[x, y] = (
                max(0, min(255, int(round(r)))),
                max(0, min(255, int(round(g)))),
                max(0, min(255, int(round(b)))),
            )

        dst_path.parent.mkdir(parents=True, exist_ok=True)
        img.save(dst_path, format="PNG", optimize=True)
        return len(ordered_mask)


def main() -> None:
    for src, dst in TARGETS:
        if not src.exists():
            raise FileNotFoundError(f"Missing source reel cover: {src}")
        count = remove_top_left_play_triangle(src, dst)
        print(f"Retouched {src.name} -> {dst.name} ({count} pixels inpainted)")


if __name__ == "__main__":
    main()

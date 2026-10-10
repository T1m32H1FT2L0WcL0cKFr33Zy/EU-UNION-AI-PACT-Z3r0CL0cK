# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Reusable PIL effect helpers for the X-Graph door scene.

Everything here is a pure function of (size, seed, params) or of the
virtual time ``vt`` — frames are deterministic, so the offline render
and the browser preview stay in sync.
"""

from __future__ import annotations

import math
import random

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

RED = (255, 30, 40)
CYAN = (0, 220, 255)
AMBER = (255, 180, 60)
GREEN = (60, 255, 140)


def radial_glow(size: int, inner: int = 255, outer: int = 0, power: float = 2.2) -> Image.Image:
    """'L' radial falloff, bright centre -> transparent edge."""
    y, x = np.mgrid[0:size, 0:size]
    d = np.sqrt((x - size / 2) ** 2 + (y - size / 2) ** 2) / (size / 2)
    a = np.clip(1.0 - d, 0.0, 1.0) ** power
    return Image.fromarray((inner + (outer - inner) * (1 - a)).astype(np.uint8), "L")


def tint_glow(alpha: Image.Image, rgb: tuple[int, int, int]) -> Image.Image:
    out = Image.new("RGBA", alpha.size, rgb + (0,))
    out.putalpha(alpha)
    return out


def starfield(w: int, h: int, n: int, seed: int) -> Image.Image:
    rng = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for _ in range(n):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        r = rng.uniform(0.4, 1.8)
        b = rng.randint(90, 255)
        warm = rng.random() < 0.12
        col = (b, b, min(255, b + 30), 255) if not warm else (b, int(b * 0.75), int(b * 0.55), 255)
        d.ellipse([x - r, y - r, x + r, y + r], fill=col)
        if r > 1.2:
            d.line([x - r * 3, y, x + r * 3, y], fill=col[:3] + (60,), width=1)
            d.line([x, y - r * 3, x, y + r * 3], fill=col[:3] + (60,), width=1)
    return img


def _octave_noise(w: int, h: int, seed: int, octaves: int = 5) -> np.ndarray:
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        sw, sh = max(2, w >> (o + 2)), max(2, h >> (o + 2))
        layer = rng.random((sh, sw)).astype(np.float32)
        layer_img = Image.fromarray((layer * 255).astype(np.uint8), "L").resize(
            (w, h), Image.Resampling.BICUBIC
        )
        acc += np.asarray(layer_img, dtype=np.float32) / 255.0 * amp
        total += amp
        amp *= 0.55
    return acc / total


def nebula(w: int, h: int, seed: int) -> Image.Image:
    """Blue/violet cloud layer (RGB), heavily blurred multi-octave noise."""
    n = _octave_noise(w, h, seed)
    n = np.clip((n - n.min()) / (np.ptp(n) + 1e-6), 0, 1) ** 1.6
    r = (n * 40 + n * n * 60).astype(np.uint8)
    g = (n * 60 + n * n * 90).astype(np.uint8)
    b = (n * 140 + n * n * 115).astype(np.uint8)
    img = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")
    return img.filter(ImageFilter.GaussianBlur(2))


def vignette(w: int, h: int, strength: int = 130) -> Image.Image:
    a = np.asarray(radial_glow(max(w, h), inner=255, outer=0, power=1.6), dtype=np.float32) / 255
    alpha = Image.fromarray((a * 255).astype(np.uint8), "L").resize(
        (w, h), Image.Resampling.BICUBIC
    )
    inv = ImageChops.invert(alpha).point(lambda v: int(v * strength / 255))
    return tint_glow(inv, (0, 0, 0))


def scanlines(w: int, h: int, spacing: int = 3, alpha: int = 14) -> Image.Image:
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y in range(0, h, spacing):
        d.line([(0, y), (w, y)], fill=(0, 0, 0, alpha))
    return img


def glass_panel(
    base: Image.Image,
    box: tuple[int, int, int, int],
    radius: int = 18,
    fill: tuple[int, int, int, int] = (16, 24, 34, 150),
    border: tuple[int, int, int, int] = (140, 200, 255, 90),
) -> None:
    """Frosted-glass style translucent rounded panel, drawn in place."""
    x0, y0, x1, y1 = box
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle(box, radius, fill=fill, outline=border, width=1)
    d.line([(x0 + radius, y0 + 1), (x1 - radius, y0 + 1)], fill=(255, 255, 255, 45), width=1)
    base.alpha_composite(layer)


def draw_tracked_text(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font,
    fill: tuple[int, int, int, int],
    tracking: int = 6,
    anchor_center_x: bool = True,
) -> None:
    """Letter-spaced text; xy is the top-left (or top-centre)."""
    widths = [draw.textlength(ch, font=font) for ch in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x = xy[0] - total / 2 if anchor_center_x else xy[0]
    for ch, cw in zip(text, widths, strict=True):
        draw.text((x, xy[1]), ch, font=font, fill=fill)
        x += cw + tracking


def glow_text(
    img: Image.Image,
    center: tuple[float, float],
    text: str,
    font,
    fill: tuple[int, int, int] = (235, 240, 250),
    glow_rgb: tuple[int, int, int] = CYAN,
    tracking: int = 8,
    alpha: int = 255,
    blur: int = 10,
) -> None:
    """Text with a soft coloured halo, centred at ``center``."""
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    widths = [d.textlength(ch, font=font) for ch in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x = center[0] - total / 2
    asc, desc = font.getmetrics()
    y = center[1] - (asc + desc) / 2
    for ch, cw in zip(text, widths, strict=True):
        d.text((x, y), ch, font=font, fill=fill + (alpha,))
        x += cw + tracking
    halo = layer.filter(ImageFilter.GaussianBlur(blur))
    tinted = Image.new("RGBA", img.size, glow_rgb + (0,))
    tinted.putalpha(halo.split()[3].point(lambda v: v * 2 // 3))
    img.alpha_composite(tinted)
    img.alpha_composite(layer)


def ember_particles(
    vt: float,
    w: int,
    h: int,
    count: int = 90,
    seed: int = 11,
    color: tuple[int, int, int] = CYAN,
    warm_frac: float = 0.3,
) -> Image.Image:
    """Rising energy embers — deterministic function of virtual time."""
    rng = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for _ in range(count):
        x0 = rng.uniform(0, w)
        phase = rng.random()
        speed = rng.uniform(0.35, 1.1)
        drift = rng.uniform(-40, 40)
        r = rng.uniform(0.8, 2.8)
        rise = (vt * speed + phase) % 1.0
        x = x0 + drift * math.sin(vt * 6.28 + phase * 6.28)
        y = h * (1.05 - rise * 1.15)
        fade = math.sin(rise * math.pi)
        a = int(200 * fade)
        if a <= 4 or not (0 <= y <= h):
            continue
        col = (255, 170, 90) if rng.random() < warm_frac else color
        d.ellipse([x - r * 2.2, y - r * 2.2, x + r * 2.2, y + r * 2.2], fill=col + (a // 4,))
        d.ellipse([x - r, y - r, x + r, y + r], fill=col + (a,))
    return img


def spotlight_sweep(
    vt: float,
    w: int,
    h: int,
    color: tuple[int, int, int] = (140, 210, 255),
    peak_alpha: int = 46,
) -> Image.Image:
    """Moving radial highlight — the CSS mouse-spotlight as a video sweep."""
    cx = w * (0.5 + 0.38 * math.sin(vt * math.tau * 1.0))
    cy = h * (0.45 + 0.25 * math.cos(vt * math.tau * 0.7))
    size = int(min(w, h) * 0.9)
    alpha = radial_glow(
        size, inner=int(peak_alpha * (0.6 + 0.4 * math.sin(vt * math.tau * 2))), power=1.8
    )
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    glow = tint_glow(alpha, color)
    layer.alpha_composite(glow, (int(cx - size / 2), int(cy - size / 2)))
    return layer

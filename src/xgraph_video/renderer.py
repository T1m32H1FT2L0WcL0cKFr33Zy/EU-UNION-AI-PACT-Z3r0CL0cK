# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Door-scene frame renderer (PIL).

One frame is a pure function of virtual time ``vt``:

    bg parallax -> plasma core -> aperture door panels -> segmented ring
    -> embers -> spotlight sweep -> glass HUD -> kinetic typography
    -> vignette/scanlines -> camera push-in.

Visual language follows the Freezy Cloudy flag (black/white checker,
red ring) crossed with the sci-fi portal interiors from the reference
artwork: deep space, cyan plasma core, machined ring, red accent arcs.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import cast

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from xgraph_video.door_state import DoorState, DoorStateResult
from xgraph_video.effects import (
    AMBER,
    CYAN,
    GREEN,
    RED,
    draw_tracked_text,
    ember_particles,
    glass_panel,
    glow_text,
    nebula,
    radial_glow,
    scanlines,
    spotlight_sweep,
    starfield,
    tint_glow,
    vignette,
)
from xgraph_video.srt import Cue
from xgraph_video.xgraph import XGraphCurve

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

_STATE_COLOR = {
    DoorState.CLOSED: RED,
    DoorState.OPENING: AMBER,
    DoorState.OPEN: CYAN,
    DoorState.HOLD: GREEN,
    DoorState.CLOSING: AMBER,
}


def _font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return cast(ImageFont.FreeTypeFont, ImageFont.load_default())


def _vgrad(w: int, h: int, top: tuple[int, int, int], bottom: tuple[int, int, int]) -> Image.Image:
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    arr = np.empty((h, w, 3), dtype=np.uint8)
    for i, (a, b) in enumerate(zip(top, bottom, strict=True)):
        arr[:, :, i] = (a + (b - a) * t).astype(np.uint8)
    return Image.fromarray(arr, "RGB")


def _circle_mask(size: int, radius: float) -> Image.Image:
    m = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(m)
    c = size / 2
    d.ellipse([c - radius, c - radius, c + radius, c + radius], fill=255)
    return m.filter(ImageFilter.GaussianBlur(1))


@dataclass
class DoorSceneRenderer:
    """Renders one stylised sci-fi portal door per frame."""

    width: int = 1920
    height: int = 1080
    seed: int = 7
    camera_curve: XGraphCurve = field(
        default_factory=lambda: XGraphCurve.from_pairs(
            [(0.0, 0.0), (0.45, 0.55), (0.7, 0.75), (1.0, 1.0)]
        )
    )
    brand_title: str = "FREEZY CLOUDY"
    brand_tagline: str = "VIRTUAL SOVEREIGNTY · REAL IMPACT"
    brand_footer: str = "EXIT-NAUT · SYSTEM ONLINE · VAULTS & CLEARING · FOREVER"
    _bg: Image.Image = field(init=False, repr=False)
    _plasma: Image.Image = field(init=False, repr=False)
    _vignette: Image.Image = field(init=False, repr=False)
    _scan: Image.Image = field(init=False, repr=False)

    def __post_init__(self) -> None:
        w, h = self.width, self.height
        base = _vgrad(w, h, (6, 9, 18), (2, 3, 8))
        base = Image.blend(base, nebula(w, h, self.seed), 0.55).convert("RGBA")
        base.alpha_composite(starfield(w, h, int(w * h / 2600), self.seed + 1))
        self._bg = base
        self._plasma = self._make_plasma()
        self._vignette = vignette(w, h)
        self._scan = scanlines(w, h)

    @property
    def aperture(self) -> tuple[float, float, float]:
        """Centre (cx, cy) and radius of the portal opening."""
        return self.width / 2, self.height * 0.52, self.height * 0.30

    def _make_plasma(self) -> Image.Image:
        """Swirling plasma disc seen through the open aperture."""
        size = int(min(self.width, self.height) * 0.95)
        noise = (
            np.asarray(nebula(size, size, self.seed + 5).resize((size, size)), dtype=np.float32)
            / 255.0
        )
        y, x = np.mgrid[0:size, 0:size]
        cx = cy = size / 2
        d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / (size / 2)
        swirl = 0.5 + 0.5 * np.sin(np.arctan2(y - cy, x - cx) * 3 + d * 14)
        core = np.clip(1 - d, 0, 1) ** 3.2
        energy = np.clip(noise[..., 2] * 0.9 + swirl * 0.5 + core * 2.0, 0, 2.2) / 2.2
        r = (energy * 90 + core * 255).clip(0, 255).astype(np.uint8)
        g = (energy * 170 + core * 255).clip(0, 255).astype(np.uint8)
        b = (energy * 255 + core * 255).clip(0, 255).astype(np.uint8)
        alpha = (np.clip(1 - d, 0, 1) ** 0.65 * 255).astype(np.uint8)
        return Image.fromarray(np.stack([r, g, b, alpha], axis=-1), "RGBA")

    # ------------------------------------------------------------------
    # layer helpers
    # ------------------------------------------------------------------

    def _draw_ring(self, img: Image.Image, vt: float) -> None:
        cx, cy, r = self.aperture
        d = ImageDraw.Draw(img)
        seg = 26
        # machined outer ring
        for k in range(seg):
            a0 = k * 360 / seg + 1.5
            a1 = (k + 1) * 360 / seg - 1.5
            tone = 90 + int(30 * math.sin(k * 1.7))
            d.arc(
                [cx - r * 1.22, cy - r * 1.22, cx + r * 1.22, cy + r * 1.22],
                a0,
                a1,
                fill=(tone, tone + 8, tone + 16, 255),
                width=int(r * 0.10),
            )
            # tick lights every third segment
            if k % 3 == 0:
                am = math.radians((a0 + a1) / 2)
                tx, ty = cx + r * 1.22 * math.cos(am), cy + r * 1.22 * math.sin(am)
                lit = 120 + 100 * math.sin(vt * math.tau * 2 + k)
                d.ellipse([tx - 3, ty - 3, tx + 3, ty + 3], fill=(80, 200, 255, int(lit)))
        # inner rim
        d.arc(
            [cx - r * 1.05, cy - r * 1.05, cx + r * 1.05, cy + r * 1.05],
            0,
            360,
            fill=(150, 160, 180, 255),
            width=6,
        )
        # Freezy-red accent arc sweeping slowly
        a0 = -90 + vt * 40
        d.arc(
            [cx - r * 1.13, cy - r * 1.13, cx + r * 1.13, cy + r * 1.13],
            a0,
            a0 + 210,
            fill=RED + (255,),
            width=10,
        )

    def _draw_door(self, img: Image.Image, open_amount: float, vt: float) -> None:
        cx, cy, r = self.aperture
        size = int(r * 2.4)
        top = int(cy - size / 2)
        left = int(cx - size / 2)
        mask = _circle_mask(size, size / 2 * 0.92)

        panels = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        pd = ImageDraw.Draw(panels)
        half = size // 2
        gap = open_amount * half  # leaf slide distance
        plate = (38, 44, 56, 255)
        edge = RED
        for sign in (-1, 1):
            # closed: leaves cover [0,half] and [half,size]; opening slides them apart
            if sign < 0:
                x0, x1 = -gap, half - gap
            else:
                x0, x1 = half + gap, size + gap
            if x1 <= x0:
                continue
            pd.rectangle([x0, 0, x1, size], fill=plate)
            # metallic striping
            for yy in range(12, size, 46):
                pd.line([(x0 + 6, yy), (x1 - 6, yy)], fill=(60, 68, 84, 255), width=3)
            # glowing red seam facing the gap
            seam_x = x1 if sign < 0 else x0
            pd.line([(seam_x, 0), (seam_x, size)], fill=edge + (220,), width=4)
        # etched centre glyph while mostly shut
        if open_amount < 0.7:
            a = int(200 * (1 - open_amount / 0.7))
            gc = size / 2
            pd.ellipse(
                [gc - r * 0.28, gc - r * 0.28, gc + r * 0.28, gc + r * 0.28],
                outline=(200, 210, 225, a),
                width=6,
            )
            pd.line([(gc, gc - r * 0.13), (gc, gc + r * 0.10)], fill=(200, 210, 225, a), width=10)
            pd.ellipse(
                [gc - 9, gc - r * 0.28 - 9, gc + 9, gc - r * 0.28 + 9], fill=(200, 210, 225, a)
            )
            pd.arc(
                [gc - r * 0.19, gc - r * 0.19, gc + r * 0.19, gc + r * 0.19],
                20,
                160,
                fill=(200, 210, 225, a),
                width=10,
            )
        panels.putalpha(Image.composite(panels.split()[3], Image.new("L", (size, size), 0), mask))
        img.alpha_composite(panels, (left, top))

    def _draw_hud(self, img: Image.Image, door: DoorStateResult, vt: float, real_s: float) -> None:
        w, h = self.width, self.height
        f_sm = _font(FONT_MONO, 20)
        f_lg = _font(FONT_BOLD, 30)
        d = ImageDraw.Draw(img)
        # left panel — door state
        lp = (40, int(h * 0.30), 330, int(h * 0.62))
        glass_panel(img, lp)
        d = ImageDraw.Draw(img)
        x, y = lp[0] + 22, lp[1] + 18
        d.text((x, y), "3D DOOR STATE", font=f_sm, fill=(140, 200, 255, 230))
        y += 40
        d.text((x, y), door.state.value.upper(), font=f_lg, fill=_STATE_COLOR[door.state] + (255,))
        y += 52
        d.text((x, y), "OPEN", font=f_sm, fill=(160, 170, 185, 220))
        bw = lp[2] - x - 22
        d.rounded_rectangle([x, y + 26, x + bw, y + 40], 7, outline=(120, 140, 160, 160))
        d.rounded_rectangle(
            [x, y + 26, x + bw * door.open_amount, y + 40],
            7,
            fill=_STATE_COLOR[door.state] + (230,),
        )
        # right panel — X-graph telemetry
        rp = (w - 330, int(h * 0.30), w - 40, int(h * 0.62))
        glass_panel(img, rp)
        x, y = rp[0] + 22, rp[1] + 18
        d.text((x, y), "X-GRAPH", font=f_sm, fill=(140, 200, 255, 230))
        y += 40
        d.text((x, y), f"VT {vt:0.3f}", font=f_sm, fill=(220, 230, 240, 240))
        y += 30
        d.text((x, y), f"RT {real_s:05.2f}s", font=f_sm, fill=(160, 170, 185, 220))
        y += 44
        bw = rp[2] - x - 22
        d.rounded_rectangle([x, y, x + bw, y + 14], 7, outline=(120, 140, 160, 160))
        d.rounded_rectangle([x, y, x + bw * vt, y + 14], 7, fill=CYAN + (230,))
        y += 34
        # mini curve sparkline
        curve = self.camera_curve
        pts = []
        for i in range(33):
            sx = x + bw * i / 32
            sy = y + 40 - curve.evaluate(i / 32) * 36
            pts.append((sx, sy))
        d.line(pts, fill=(0, 220, 255, 200), width=2)
        mx = x + bw * vt
        my = y + 40 - curve.evaluate(vt) * 36
        d.ellipse([mx - 5, my - 5, mx + 5, my + 5], fill=RED + (255,))

    def _draw_caption(self, img: Image.Image, vt: float, cues: list[Cue], real_s: float) -> None:
        cue = next((c for c in cues if c.start_s <= real_s < c.end_s), None)
        if cue is None:
            return
        prog = (real_s - cue.start_s) / max(1e-6, cue.end_s - cue.start_s)
        fade = min(1.0, prog / 0.14, (1 - prog) / 0.14)
        scale = 0.94 + 0.06 * min(1.0, prog / 0.2)
        size = max(24, int(self.height * 0.062 * scale))
        layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
        glow_text(
            layer,
            (self.width / 2, self.height * 0.845),
            cue.text.upper(),
            _font(FONT_BOLD, size),
            fill=(240, 245, 252),
            glow_rgb=CYAN,
            tracking=6,
            alpha=int(255 * fade),
        )
        img.alpha_composite(layer)

    def _draw_brand(self, img: Image.Image, vt: float) -> None:
        intro = min(1.0, vt / 0.06)
        a = int(255 * intro)
        glow_text(
            img,
            (self.width / 2, self.height * 0.085),
            self.brand_title,
            _font(FONT_BOLD, int(self.height * 0.052)),
            fill=(235, 238, 244),
            glow_rgb=RED,
            tracking=18,
            alpha=a,
        )
        if intro > 0:
            d = ImageDraw.Draw(img)
            draw_tracked_text(
                d,
                (self.width / 2, self.height * 0.135),
                self.brand_tagline,
                _font(FONT_REG, int(self.height * 0.019)),
                (200, 208, 220, int(200 * intro)),
                tracking=10,
            )
            # footer strip
            fy = self.height * 0.93
            d.line(
                [(self.width * 0.1, fy - 18), (self.width * 0.9, fy - 18)],
                fill=(120, 140, 160, 90),
                width=1,
            )
            d.line(
                [(self.width * 0.1, fy - 18), (self.width * (0.1 + 0.8 * vt), fy - 18)],
                fill=RED + (220,),
                width=3,
            )
            draw_tracked_text(
                d,
                (self.width / 2, fy),
                self.brand_footer,
                _font(FONT_REG, int(self.height * 0.016)),
                (170, 180, 195, int(210 * intro)),
                tracking=8,
            )

    # ------------------------------------------------------------------

    def render(
        self,
        vt: float,
        door: DoorStateResult,
        cues: list[Cue] | None = None,
        real_s: float = 0.0,
    ) -> Image.Image:
        cam = self.camera_curve.evaluate(vt)
        w, h = self.width, self.height
        # parallax drift: background pans slower than the scene
        px = int(math.sin(vt * math.tau * 0.5) * 18)
        py = int(math.cos(vt * math.tau * 0.35) * 10)
        frame = Image.new("RGBA", (w, h))
        frame.alpha_composite(self._bg, (px - 8, py - 6))

        cx, cy, r = self.aperture
        # plasma behind the aperture; rotates + brightens as it opens
        pc = self._plasma.size[0] / 2
        plasma = self._plasma.rotate(vt * 55, resample=Image.Resampling.BILINEAR, center=(pc, pc))
        gain = 0.30 + 0.70 * door.open_amount
        a = plasma.split()[3].point(lambda v: int(v * gain))
        plasma.putalpha(a)
        ps = plasma.size[0]
        frame.alpha_composite(plasma, (int(cx - ps / 2), int(cy - ps / 2)))

        self._draw_door(frame, door.open_amount, vt)
        self._draw_ring(frame, vt)

        # core glow burst on top of the ring while open
        if door.open_amount > 0.02:
            gs = int(r * 2.2 * door.open_amount)
            glow = tint_glow(
                radial_glow(max(gs, 8), inner=int(120 * door.open_amount), power=2.0),
                (160, 230, 255),
            )
            frame.alpha_composite(glow, (int(cx - gs / 2), int(cy - gs / 2)))

        frame.alpha_composite(ember_particles(vt, w, h, color=CYAN))
        frame.alpha_composite(spotlight_sweep(vt, w, h))
        self._draw_hud(frame, door, vt, real_s)
        self._draw_brand(frame, vt)
        self._draw_caption(frame, vt, cues or [], real_s)
        frame.alpha_composite(self._vignette)
        frame.alpha_composite(self._scan)

        # camera push-in: crop to centre, zoom 1.00 -> 1.14
        zoom = 1.0 + 0.14 * cam
        cw, ch = w / zoom, h / zoom
        box = (int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))
        return frame.crop(box).resize((w, h), Image.Resampling.BICUBIC).convert("RGB")

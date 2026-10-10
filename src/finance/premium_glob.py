# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Premium Glob concept dataclasses for the EU-Union AI Pact visual identity.

This module defines typed, self-contained data structures that describe a
metallic 3D "Premium Glob" — a glowing celestial sphere inspired by EU Union
colours (blue / gold) and a metallic palette (Pink, Red, Gold, Bronze,
Silver, Titanium).

Typical usage:
    from premium_glob.premium_glob import EuPremiumGlob, EuPremiumPalette
    palette = EuPremiumPalette()
    glob = EuPremiumGlob(name="EU Premium Glob", palette=palette)
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import List, Tuple


@dataclass(frozen=True)
class MetallicColour:
    """A single metallic colour swatch with CSS values and HSL description."""

    name: str
    hex_value: str
    css_gradient: str
    hsl: Tuple[int, int, int]
    metallic_level: float  # 0.0 matte → 1.0 chrome-like


@dataclass(frozen=True)
class EuPremiumPalette:
    """The canonical Premium-Glob metallic colour palette.

    Includes EU-Union accent colours and six metallic surface tones.
    All colours are pre-defined as frozen dataclass instances so the
    palette can be serialized cleanly to JSON by consumers.
    """

    eu_union_blue: MetallicColour = field(
        default_factory=lambda: MetallicColour(
            name="EU Union Blue",
            hex_value="#003399",
            css_gradient="linear-gradient(135deg, #003399 0%, #002266 50%, #001144 100%)",
            hsl=(224, 100, 30),
            metallic_level=0.45,
        )
    )
    eu_gold: MetallicColour = field(
        default_factory=lambda: MetallicColour(
            name="EU Gold",
            hex_value="#FFCC00",
            css_gradient="linear-gradient(135deg, #FFEE99 0%, #FFCC00 40%, #CC9900 100%)",
            hsl=(48, 100, 50),
            metallic_level=0.75,
        )
    )
    premium_pink: MetallicColour = field(
        default_factory=lambda: MetallicColour(
            name="Premium Pink",
            hex_value="#FF6699",
            css_gradient="linear-gradient(135deg, #FFC2D6 0%, #FF6699 45%, #B8004D 100%)",
            hsl=(340, 100, 70),
            metallic_level=0.70,
        )
    )
    premium_red: MetallicColour = field(
        default_factory=lambda: MetallicColour(
            name="Premium Red",
            hex_value="#CC0033",
            css_gradient="linear-gradient(135deg, #FF6680 0%, #CC0033 45%, #66001A 100%)",
            hsl=(348, 100, 40),
            metallic_level=0.65,
        )
    )
    premium_gold: MetallicColour = field(
        default_factory=lambda: MetallicColour(
            name="Premium Gold",
            hex_value="#D4AF37",
            css_gradient="linear-gradient(135deg, #F9E7A5 0%, #D4AF37 40%, #8A6E05 100%)",
            hsl=(46, 65, 52),
            metallic_level=0.85,
        )
    )
    premium_bronze: MetallicColour = field(
        default_factory=lambda: MetallicColour(
            name="Premium Bronze",
            hex_value="#CD7F32",
            css_gradient="linear-gradient(135deg, #EBC79E 0%, #CD7F32 45%, #6E3C0B 100%)",
            hsl=(30, 61, 50),
            metallic_level=0.80,
        )
    )
    premium_silver: MetallicColour = field(
        default_factory=lambda: MetallicColour(
            name="Premium Silver",
            hex_value="#C0C0C0",
            css_gradient="linear-gradient(135deg, #F5F5F5 0%, #C0C0C0 45%, #6E6E6E 100%)",
            hsl=(0, 0, 75),
            metallic_level=0.90,
        )
    )
    premium_titanium: MetallicColour = field(
        default_factory=lambda: MetallicColour(
            name="Premium Titanium",
            hex_value="#7D7F82",
            css_gradient="linear-gradient(135deg, #DCDDDD 0%, #7D7F82 45%, #2E2F30 100%)",
            hsl=(220, 2, 50),
            metallic_level=0.95,
        )
    )

    @property
    def all_colours(self) -> List[MetallicColour]:
        """Return all palette colours in display order."""
        return [
            self.eu_union_blue,
            self.eu_gold,
            self.premium_pink,
            self.premium_red,
            self.premium_gold,
            self.premium_bronze,
            self.premium_silver,
            self.premium_titanium,
        ]

    @property
    def metallic_colours(self) -> List[MetallicColour]:
        """Return only the six metallic surface colours."""
        return [
            self.premium_pink,
            self.premium_red,
            self.premium_gold,
            self.premium_bronze,
            self.premium_silver,
            self.premium_titanium,
        ]


@dataclass
class Star:
    """A single star in the starfield or orbiting ring."""

    x: float  # 0.0–1.0, relative canvas width
    y: float  # 0.0–1.0, relative canvas height
    size: float  # pixel radius
    colour: str  # hex / css colour
    twinkle_speed: float  # cycles per second
    orbit_radius: float = 0.0  # 0 means static, >0 means orbital
    orbit_speed: float = 0.0  # radians per second
    orbit_phase: float = 0.0  # radians


@dataclass
class Eye:
    """A pair of blinking eyes on the Premium Glob surface."""

    x: float  # relative glob centre, -1..1
    y: float  # relative glob centre, -1..1
    radius: float
    blink_interval: float = 3.0  # seconds between blinks
    blink_duration: float = 0.15  # seconds eyes stay closed
    last_blink: float = 0.0


@dataclass
class EuPremiumGlob:
    """Composite model of the Premium Glob visual.

    Attributes:
        name: display name of the concept.
        palette: the metallic/EU colour palette.
        base_colour: currently selected metallic surface colour.
        accent_colour: EU gold accent used for highlights, stars, and ring.
        star_count: number of background twinkling stars.
        eu_star_count: number of EU-style orbiting stars.
        orbit_rings: number of orbital concentric rings.
        eyes: optional pair of blinking eyes.
    """

    name: str = "EU Premium Glob"
    palette: EuPremiumPalette = field(default_factory=EuPremiumPalette)
    base_colour: MetallicColour = field(default_factory=lambda: EuPremiumPalette().premium_titanium)
    accent_colour: MetallicColour = field(default_factory=lambda: EuPremiumPalette().eu_gold)
    star_count: int = 120
    eu_star_count: int = 12
    orbit_rings: int = 3
    eyes: List[Eye] = field(default_factory=list)

    def __post_init__(self) -> None:
        if not self.eyes:
            self.eyes = [
                Eye(x=-0.22, y=-0.08, radius=0.08),
                Eye(x=0.22, y=-0.08, radius=0.08),
            ]

    @classmethod
    def default(cls) -> "EuPremiumGlob":
        """Return the canonical Premium Glob instance."""
        return cls()

    def summary(self) -> str:
        """Return a short status summary."""
        return "{}: {} stars, {} EU orbitals".format(
            self.name, len(self.default_starfield), len(self.default_orbital_stars)
        )

    @property
    def default_starfield(self) -> List[Star]:
        """Generate a reproducible background starfield."""
        import random

        rng = random.Random(42)
        stars: List[Star] = []
        for i in range(self.star_count):
            colour = (
                self.accent_colour.hex_value
                if i % 7 == 0
                else "#FFFFFF"
                if i % 3 == 0
                else "#B8C4FF"
            )
            stars.append(
                Star(
                    x=rng.random(),
                    y=rng.random(),
                    size=rng.uniform(0.5, 2.2),
                    colour=colour,
                    twinkle_speed=rng.uniform(0.3, 1.8),
                )
            )
        return stars

    @property
    def default_orbital_stars(self) -> List[Star]:
        """Generate a ring of EU-style orbiting stars."""
        import math

        stars: List[Star] = []
        for i in range(self.eu_star_count):
            phase = (2 * math.pi * i) / self.eu_star_count
            stars.append(
                Star(
                    x=0.0,
                    y=0.0,
                    size=3.0,
                    colour=self.accent_colour.hex_value,
                    twinkle_speed=0.0,
                    orbit_radius=0.55,
                    orbit_speed=0.25,
                    orbit_phase=phase,
                )
            )
        return stars


def generate_html_data(glob: EuPremiumGlob | None = None) -> dict:
    """Serialize a Premium Glob instance into a JSON-friendly dictionary.

    Useful for embedding the concept into the HTML visualization or for
    downstream consumers that want a structured colour specification.
    """
    if glob is None:
        glob = EuPremiumGlob()

    def colour_to_dict(c: MetallicColour) -> dict:
        return {
            "name": c.name,
            "hex": c.hex_value,
            "cssGradient": c.css_gradient,
            "hsl": c.hsl,
            "metallicLevel": c.metallic_level,
        }

    return {
        "name": glob.name,
        "baseColour": colour_to_dict(glob.base_colour),
        "accentColour": colour_to_dict(glob.accent_colour),
        "starCount": glob.star_count,
        "euStarCount": glob.eu_star_count,
        "orbitRings": glob.orbit_rings,
        "palette": [colour_to_dict(c) for c in glob.palette.all_colours],
    }


if __name__ == "__main__":  # pragma: no cover
    from pprint import pprint

    glob = EuPremiumGlob()
    print("Premium Glob concept loaded.")
    pprint(generate_html_data(glob))

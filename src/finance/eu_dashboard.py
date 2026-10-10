# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""EU-Union AI Trading Dashboard – typed dataclass concept layer.

This module is a pure-data blueprint for the EU-Union AI Trading UI concept.
It is intended for py_compile validation and can be imported to inspect the
structural design of screens, components and flow steps.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple


@dataclass
class StarryBackground:
    """Cosmic navy particle canvas background."""

    base_color: str = "#030712"
    particle_count: int = 180
    star_color_low: str = "#ffffff"
    star_color_high: str = "#ffcc00"
    min_speed: float = 0.2
    max_speed: float = 1.2
    twinkle: bool = True


@dataclass
class EuGlobMascot:
    """3D EU-Glob mascot: blue sphere ringed by 12 golden EU stars."""

    name: str = "EU-Glob"
    body_color: str = "#003399"
    star_color: str = "#ffcc00"
    star_count: int = 12
    rotation_x: float = 15.0
    rotation_y: float = -25.0
    scale: float = 1.0
    pulse_speed: float = 3.0
    glow_radius: int = 80


@dataclass
class EuBottomNavItem:
    """One item in the bottom navigation bar."""

    label: str
    icon: str
    href: str = "#"
    badge: Optional[str] = None
    active: bool = False


@dataclass
class EuLiveTicker:
    """Live pulse ticker strip at the top of the dashboard."""

    symbols: List[Tuple[str, float, float]] = field(
        default_factory=lambda: [
            ("BTC/EUR", 58734.21, 1.42),
            ("ETH/EUR", 3124.55, -0.31),
            ("AAPL", 187.45, 0.68),
            ("SAP", 186.12, 0.95),
            ("EUR/USD", 1.0843, 0.12),
            ("ASML", 840.50, -0.45),
            ("DAX", 17785.00, 0.56),
            ("FTSE", 8192.40, 0.21),
        ]
    )
    speed_px_per_sec: float = 60.0
    update_interval_ms: int = 2500
    highlight_color: str = "#ffcc00"
    negative_color: str = "#ff6b6b"


@dataclass
class EuPortfolioCard:
    """A quadrant / summary card for the portfolio view."""

    title: str
    balance: float
    delta_pct: float
    currency: str = "EUR"
    icon: str = ""
    chart_data: List[float] = field(default_factory=list)


@dataclass
class EuPredictionMarket:
    """EU prediction market snapshot panel."""

    title: str = "EU Prediction Market"
    events: List[Dict[str, object]] = field(
        default_factory=lambda: [
            {"question": "ECB rate cut by Q4 2025", "yes": 62.0, "volume": "€4.2M"},
            {"question": "EU AI Act early enforcement", "yes": 78.0, "volume": "€1.8M"},
            {"question": "Carbon border tariff expansion", "yes": 55.0, "volume": "€3.1M"},
        ]
    )
    yes_color: str = "#003399"
    no_color: str = "#ffcc00"


@dataclass
class EuConceptStep:
    """A single step in the 6-step Atlas Concept-Flow."""

    step_number: int
    title: str
    description: str
    cta_label: str = "Next"
    icon: str = ""


@dataclass
class EuGlobConceptScreen:
    """Full screen driving the 6-step Atlas Concept-Flow."""

    title: str = "Atlas Concept-Flow"
    mascot: EuGlobMascot = field(default_factory=EuGlobMascot)
    steps: List[EuConceptStep] = field(
        default_factory=lambda: [
            EuConceptStep(
                1,
                "Meet EU-Glob",
                "Your AI co-pilot for EU markets, wrapped in a 3D starfield.",
                icon="🌐",
            ),
            EuConceptStep(
                2,
                "Name Setup",
                "Tell EU-Glob your trader tag and home jurisdiction.",
                icon="✏️",
            ),
            EuConceptStep(
                3,
                "Interests Grid",
                "Select sectors and instruments you want to track.",
                icon="⬜",
            ),
            EuConceptStep(
                4,
                "Autopilot Config",
                "Set risk tolerance, alerts and automation rules.",
                icon="⚙️",
            ),
            EuConceptStep(
                5,
                "Chat Concept",
                "Converse with EU-Glob in natural language for orders and insight.",
                icon="💬",
            ),
            EuConceptStep(
                6,
                "Ready Set",
                "Confirm your dashboard and launch live trading view.",
                icon="🚀",
            ),
        ]
    )


@dataclass
class EuDashboardScreen:
    """Top-level dashboard screen composed from all concepts."""

    title: str = "EU-Union AI Trading Dashboard"
    background: StarryBackground = field(default_factory=StarryBackground)
    mascot: EuGlobMascot = field(default_factory=EuGlobMascot)
    concept_screen: EuGlobConceptScreen = field(default_factory=EuGlobConceptScreen)
    ticker: EuLiveTicker = field(default_factory=EuLiveTicker)
    portfolio_cards: List[EuPortfolioCard] = field(
        default_factory=lambda: [
            EuPortfolioCard("Total Balance", 124_530.80, 2.34, icon="🏦"),
            EuPortfolioCard("Equity Curve", 87_220.00, 1.12, icon="📈"),
            EuPortfolioCard("AI Allocations", 31_310.00, 4.56, icon="🤖"),
            EuPortfolioCard("EU Prediction Book", 18_900.00, -0.78, icon="⚡"),
        ]
    )
    prediction_market: EuPredictionMarket = field(default_factory=EuPredictionMarket)
    bottom_nav: List[EuBottomNavItem] = field(
        default_factory=lambda: [
            EuBottomNavItem("MA-TIS", "📡", "#", active=True),
            EuBottomNavItem("Nautilus FIX", "🌊", "#"),
            EuBottomNavItem("MiroFish Swarm", "🐟", "#"),
            EuBottomNavItem("Zeptar Scanner", "🔍", "#"),
        ]
    )

    @classmethod
    def default(cls) -> "EuDashboardScreen":
        """Return a default dashboard screen."""
        return cls()

    def summary(self) -> str:
        """Return a short status summary."""
        return "{}: {} portfolio cards, {} concept steps".format(
            self.title, len(self.portfolio_cards), len(self.concept_screen.steps)
        )

"""Deutsche Börse connector configuration for T2S, T7 and D7 tokens.

T2S  - TARGET2-Securities settlement
T7   - Eurex T7 trading architecture
D7   - D7 post-trade services

Token values are read from the environment and are not serialised.
"""

from __future__ import annotations

from dataclasses import dataclass

from ..api_credentials import ApiCredentials

__all__ = ["DeutscheBoerseConnector"]


@dataclass
class DeutscheBoerseConnector:
    """Deutsche Börse settlement and trading connector summary."""

    t2s_configured: bool = False
    t7_configured: bool = False
    d7_configured: bool = False

    @classmethod
    def default(cls) -> DeutscheBoerseConnector:
        """Return a connector summary from the environment."""
        creds = ApiCredentials.default()
        return cls(
            t2s_configured=creds.omway_configured,
            t7_configured=creds.omway_configured,
            d7_configured=creds.omway_configured,
        )

    def summary(self) -> str:
        """Return a short status summary."""
        systems = [
            name
            for name in ("T2S", "T7", "D7")
            if getattr(self, "{}_configured".format(name.lower()))
        ]
        return "Deutsche Börse connector: {}".format(
            ", ".join(systems) if systems else "no tokens configured"
        )

# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""MA-TIS (Manual/Algorithmic Trading Intelligence System) core models."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Dict, List, Optional


class OrderType(str, Enum):
    MARKET = "market"
    LIMIT = "limit"
    STOP = "stop"
    STOP_LIMIT = "stop_limit"


class OrderSide(str, Enum):
    BUY = "buy"
    SELL = "sell"


@dataclass
class NautilusFixExecution:
    """Describes multi-broker FIX execution routing via Nautilus Trader concepts."""

    broker_id: str
    fix_session_id: str
    symbol: str
    side: OrderSide
    order_type: OrderType
    quantity: float
    price: Optional[float] = None
    stop_price: Optional[float] = None
    time_in_force: str = "day"
    tags: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "broker_id": self.broker_id,
            "fix_session_id": self.fix_session_id,
            "symbol": self.symbol,
            "side": self.side.value,
            "order_type": self.order_type.value,
            "quantity": self.quantity,
            "price": self.price,
            "stop_price": self.stop_price,
            "time_in_force": self.time_in_force,
            "tags": self.tags,
        }


@dataclass
class RiskManagement:
    """Risk controls for live execution."""

    max_position_notional: float = 1_000_000.0
    max_drawdown_pct: float = 5.0
    daily_loss_limit: float = 10_000.0
    max_orders_per_minute: int = 60
    instruments_allowed: List[str] = field(default_factory=list)

    def validate_order(self, order: NautilusFixExecution, current_exposure: float) -> bool:
        import math

        if not math.isfinite(order.quantity) or order.quantity <= 0:
            return False
        if not math.isfinite(current_exposure) or current_exposure < 0:
            return False
        if self.instruments_allowed and order.symbol not in self.instruments_allowed:
            return False
        if order.price is None or not math.isfinite(order.price) or order.price <= 0:
            return False
        notional = order.price * order.quantity
        if notional > self.max_position_notional:
            return False
        if current_exposure + notional > self.max_position_notional:
            return False
        return True


@dataclass
class MiroFishSwarmAI:
    """Swarm AI layer for multi-agent trading signal consensus."""

    swarm_id: str
    agents: List[str] = field(default_factory=list)
    consensus_threshold: float = 0.7
    signal_weights: Dict[str, float] = field(default_factory=dict)

    def consensus_signal(self, signals: Dict[str, float]) -> Optional[OrderSide]:
        weighted = sum(
            self.signal_weights.get(agent, 1.0) * signals.get(agent, 0.0) for agent in self.agents
        )
        total_weight = sum(self.signal_weights.get(agent, 1.0) for agent in self.agents)
        if total_weight == 0:
            return None
        score = weighted / total_weight
        if score >= self.consensus_threshold:
            return OrderSide.BUY
        if score <= -self.consensus_threshold:
            return OrderSide.SELL
        return None


@dataclass
class MaTisIntegration:
    """Top-level MA-TIS integration combining FIX execution, risk, and swarm AI."""

    integration_id: str = "default"
    executions: List[NautilusFixExecution] = field(default_factory=list)
    risk: RiskManagement = field(default_factory=RiskManagement)
    swarm: MiroFishSwarmAI = field(default_factory=lambda: MiroFishSwarmAI(swarm_id="default"))

    def add_execution(self, execution: NautilusFixExecution) -> None:
        self.executions.append(execution)

    @classmethod
    def default(cls) -> "MaTisIntegration":
        """Return a default MA-TIS integration instance."""
        return cls(integration_id="default")

    def summary(self) -> str:
        """Return a short status summary without revealing details."""
        data = self.summarize()
        return "MA-TIS integration {}: {} executions, {} agents".format(
            data["integration_id"], data["execution_count"], data["agent_count"]
        )

    def summarize(self) -> Dict[str, Any]:
        return {
            "integration_id": self.integration_id,
            "execution_count": len(self.executions),
            "risk_limits": {
                "max_position_notional": self.risk.max_position_notional,
                "max_drawdown_pct": self.risk.max_drawdown_pct,
                "daily_loss_limit": self.risk.daily_loss_limit,
            },
            "swarm_id": self.swarm.swarm_id,
            "agent_count": len(self.swarm.agents),
        }

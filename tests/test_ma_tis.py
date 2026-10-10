# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for MA-TIS dataclasses and logic."""

from finance.ma_tis import (
    MaTisIntegration,
    MiroFishSwarmAI,
    NautilusFixExecution,
    OrderSide,
    OrderType,
    RiskManagement,
)


def test_fix_execution_to_dict():
    exec_ = NautilusFixExecution(
        broker_id="broker_a",
        fix_session_id="fix-001",
        symbol="AAPL",
        side=OrderSide.BUY,
        order_type=OrderType.LIMIT,
        quantity=100.0,
        price=150.0,
    )
    d = exec_.to_dict()
    assert d["symbol"] == "AAPL"
    assert d["side"] == "buy"
    assert d["order_type"] == "limit"


def test_risk_management():
    risk = RiskManagement(max_position_notional=500.0)
    oversized_order = NautilusFixExecution(
        broker_id="b",
        fix_session_id="fix-002",
        symbol="TSLA",
        side=OrderSide.SELL,
        order_type=OrderType.MARKET,
        quantity=1.0,
        price=1000.0,
    )
    assert risk.validate_order(oversized_order, current_exposure=0.0) is False

    small_order = NautilusFixExecution(
        broker_id="b",
        fix_session_id="fix-003",
        symbol="AAPL",
        side=OrderSide.BUY,
        order_type=OrderType.MARKET,
        quantity=10.0,
        price=10.0,
    )
    risk2 = RiskManagement(max_position_notional=500.0)
    assert risk2.validate_order(small_order, current_exposure=0.0) is True


def test_swarm_consensus():
    swarm = MiroFishSwarmAI(
        swarm_id="alpha",
        agents=["agent_1", "agent_2", "agent_3"],
        consensus_threshold=0.6,
        signal_weights={"agent_1": 1.0, "agent_2": 1.0, "agent_3": 0.5},
    )
    assert swarm.consensus_signal({"agent_1": 1.0, "agent_2": 1.0, "agent_3": 1.0}) == OrderSide.BUY
    assert (
        swarm.consensus_signal({"agent_1": -1.0, "agent_2": -1.0, "agent_3": -0.5})
        == OrderSide.SELL
    )
    assert swarm.consensus_signal({"agent_1": 0.1, "agent_2": 0.1, "agent_3": 0.0}) is None


def test_ma_tis_integration():
    integration = MaTisIntegration(integration_id="matis-001")
    integration.add_execution(
        NautilusFixExecution(
            broker_id="c",
            fix_session_id="fix-003",
            symbol="SPY",
            side=OrderSide.BUY,
            order_type=OrderType.MARKET,
            quantity=10.0,
        )
    )
    summary = integration.summarize()
    assert summary["execution_count"] == 1
    assert summary["swarm_id"] == "default"

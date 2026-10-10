# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the -|zEpTaR|- semantic scanner."""

from finance.zeptar_semantic_scanner import (
    ArchitecturalBinding,
    SemanticCategory,
    ZeptarSemanticScanner,
)

SAMPLE_SOURCE = """
async def stream_market_data(feed: str): pass
def execute_order(symbol: str): pass
def verify_policy(): pass
def helper_util(): pass
"""


def test_scanner_finds_functions():
    scanner = ZeptarSemanticScanner(binding=ArchitecturalBinding.AVALONIA)
    findings = scanner.scan_source(SAMPLE_SOURCE)
    names = {f.name for f in findings}
    assert names == {"stream_market_data", "execute_order", "verify_policy", "helper_util"}


def test_scanner_categorizes_and_triggers():
    scanner = ZeptarSemanticScanner(binding=ArchitecturalBinding.UNO)
    findings = scanner.scan_source(SAMPLE_SOURCE)
    by_name = {f.name: f for f in findings}

    assert (
        by_name["execute_order"].semantic_category == SemanticCategory.FINANCIAL_TRADING_EXECUTION
    )
    assert by_name["stream_market_data"].semantic_category == SemanticCategory.MARKET_DATA_STREAM
    assert by_name["verify_policy"].semantic_category == SemanticCategory.SECURITY_AND_COMPLIANCE
    assert by_name["helper_util"].semantic_category == SemanticCategory.GENERAL_SYSTEM_UTILITY

    assert by_name["stream_market_data"].is_async is True
    assert by_name["execute_order"].is_async is False
    assert (
        by_name["stream_market_data"].zeptar_trigger
        == "zeptar::market_data_stream::async::stream_market_data"
    )


def test_scanner_registry():
    import tempfile
    from pathlib import Path

    scanner = ZeptarSemanticScanner(binding=ArchitecturalBinding.UNO)
    with tempfile.TemporaryDirectory() as tmp:
        file = Path(tmp) / "sample.py"
        file.write_text(SAMPLE_SOURCE)
        registry = scanner.scan_path(file)
        assert registry.source_path == str(file.resolve())
        assert len(registry.findings) == 4


def test_scanner_cli():
    import tempfile
    from pathlib import Path

    from finance.zeptar_semantic_scanner import main

    with tempfile.TemporaryDirectory() as tmp:
        file = Path(tmp) / "sample.py"
        file.write_text("def trade(): pass")
        main([str(tmp), "avalonia"])

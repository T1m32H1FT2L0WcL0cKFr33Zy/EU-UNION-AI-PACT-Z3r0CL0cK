# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the integrated DP Masterbook knowledge registry."""

from __future__ import annotations

from finance.masterbook_registry import MasterbookIndex


def test_masterbook_default_index_loads_full_corpus() -> None:
    idx = MasterbookIndex.default()
    info = idx.to_dict()
    assert info["present"] is True
    assert info["total_files"] >= 180
    assert info["infographics_count"] == 8
    assert len(info["catalog_sha256"]) == 64

    sections = idx.sections()
    assert "TEIL_I_KONZEPTE" in sections
    assert "TEIL_V_ROH_KONZEPTE" in sections
    assert "TEIL_VII_ROTA_VATICAN" in sections
    assert "BILDER" in sections


def test_masterbook_search_and_summary() -> None:
    idx = MasterbookIndex.default()
    finance_hits = idx.search("finance")
    assert len(finance_hits) >= 3
    assert "DP Masterbook:" in idx.summary()

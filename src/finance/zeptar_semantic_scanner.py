# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""-|zEpTaR|- semantic AST scanner."""

from __future__ import annotations

import ast
import json
import sys
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Any, Dict, List, Optional


class SemanticCategory(str, Enum):
    FINANCIAL_TRADING_EXECUTION = "financial_trading_execution"
    SECURITY_AND_COMPLIANCE = "security_and_compliance"
    MARKET_DATA_STREAM = "market_data_stream"
    GENERAL_SYSTEM_UTILITY = "general_system_utility"


class ArchitecturalBinding(str, Enum):
    UNO = "uno"
    AVALONIA = "avalonia"


@dataclass
class ZeptarFinding:
    """A single semantic finding extracted from source code."""

    name: str
    node_type: str
    is_async: bool
    semantic_category: SemanticCategory
    zeptar_trigger: str
    architectural_binding: ArchitecturalBinding
    source_file: Optional[str] = None
    line_no: Optional[int] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "name": self.name,
            "node_type": self.node_type,
            "is_async": self.is_async,
            "semantic_category": self.semantic_category.value,
            "zeptar_trigger": self.zeptar_trigger,
            "architectural_binding": self.architectural_binding.value,
            "source_file": self.source_file,
            "line_no": self.line_no,
        }


@dataclass
class ZeptarRegistry:
    """JSON-serializable registry emitted by the scanner."""

    source_path: str
    findings: List[ZeptarFinding] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "source_path": self.source_path,
            "metadata": self.metadata,
            "findings_count": len(self.findings),
            "findings": [f.to_dict() for f in self.findings],
        }

    def to_json(self, indent: int = 2) -> str:
        return json.dumps(self.to_dict(), indent=indent, default=str)


class ZeptarSemanticScanner:
    """Walks Python AST and categorizes semantic forms for MA-TIS / Zeptar integration."""

    TRADING_HINTS = {
        "order",
        "trade",
        "execution",
        "fix",
        "broker",
        "position",
        "portfolio",
        "nautilus",
    }
    SECURITY_HINTS = {
        "security",
        "compliance",
        "encrypt",
        "auth",
        "audit",
        "risk",
        "verify",
        "policy",
    }
    MARKET_DATA_HINTS = {
        "market",
        "quote",
        "tick",
        "stream",
        "feed",
        "bar",
        "candle",
        "data",
    }

    def __init__(self, binding: ArchitecturalBinding = ArchitecturalBinding.UNO) -> None:
        self.binding = binding
        self._registry: Optional[ZeptarRegistry] = None

    def _classify_name(self, name: str) -> SemanticCategory:
        lowered = name.lower()
        if any(h in lowered for h in self.TRADING_HINTS):
            return SemanticCategory.FINANCIAL_TRADING_EXECUTION
        if any(h in lowered for h in self.SECURITY_HINTS):
            return SemanticCategory.SECURITY_AND_COMPLIANCE
        if any(h in lowered for h in self.MARKET_DATA_HINTS):
            return SemanticCategory.MARKET_DATA_STREAM
        return SemanticCategory.GENERAL_SYSTEM_UTILITY

    def _trigger_for(self, category: SemanticCategory, is_async: bool, name: str) -> str:
        suffix = "async" if is_async else "sync"
        return f"zeptar::{category.value}::{suffix}::{name}"

    def scan_source(self, source: str, source_file: Optional[str] = None) -> List[ZeptarFinding]:
        try:
            tree = ast.parse(source)
        except SyntaxError as exc:
            raise ValueError(f"Failed to parse {source_file or '<string>'}: {exc}") from exc

        findings: List[ZeptarFinding] = []
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                category = self._classify_name(node.name)
                findings.append(
                    ZeptarFinding(
                        name=node.name,
                        node_type=type(node).__name__,
                        is_async=isinstance(node, ast.AsyncFunctionDef),
                        semantic_category=category,
                        zeptar_trigger=self._trigger_for(
                            category, isinstance(node, ast.AsyncFunctionDef), node.name
                        ),
                        architectural_binding=self.binding,
                        source_file=source_file,
                        line_no=getattr(node, "lineno", None),
                    )
                )
        return findings

    def scan_path(self, path: Path) -> ZeptarRegistry:
        if path.is_file():
            files = [path]
        else:
            files = [p for p in path.rglob("*.py") if p.is_file()]

        findings: List[ZeptarFinding] = []
        for file_path in files:
            source = file_path.read_text(encoding="utf-8")
            findings.extend(self.scan_source(source, source_file=str(file_path)))

        self._registry = ZeptarRegistry(
            source_path=str(path.resolve()),
            findings=findings,
            metadata={"binding": self.binding.value, "scanned_files": len(files)},
        )
        return self._registry

    def get_registry(self) -> Optional[ZeptarRegistry]:
        return self._registry

    @classmethod
    def default(cls) -> "ZeptarSemanticScanner":
        """Return a default scanner instance."""
        return cls()

    def summary(self) -> str:
        """Return a short status summary."""
        return "Zeptar scanner (binding={})".format(self.binding.value)

    def to_dict(self) -> Dict[str, Any]:
        """Return a serialisable summary of the scanner configuration."""
        return {
            "binding": self.binding.value,
            "trading_hints": sorted(self.TRADING_HINTS),
            "security_hints": sorted(self.SECURITY_HINTS),
            "market_data_hints": sorted(self.MARKET_DATA_HINTS),
        }


def main(argv: List[str] = sys.argv[1:]) -> None:
    """CLI entry point for the Zeptar semantic scanner."""
    target = argv[0] if argv else "."
    binding_arg = argv[1] if len(argv) > 1 else "uno"
    binding = (
        ArchitecturalBinding(binding_arg)
        if binding_arg in {"uno", "avalonia"}
        else ArchitecturalBinding.UNO
    )
    scanner = ZeptarSemanticScanner(binding=binding)
    registry = scanner.scan_path(Path(target))
    print(registry.to_json())


if __name__ == "__main__":
    main()

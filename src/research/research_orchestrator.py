# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
research_orchestrator.py

Orchestrates the Deep-Research-Workflow:
1. Fetch transcript (via transcript_fetcher.py)
2. Semantic hardening
3. Compliance gateway
4. Integration check

The orchestrator never extracts browser cookies or session data.
"""

import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

from compliance.compliance_engine import ComplianceEngine, ComplianceResult, ComplianceStatus


@dataclass
class ResearchResult:
    source_url: str
    transcript_path: str
    compliance_result: ComplianceResult
    integrated: bool


class ResearchOrchestrator:
    """Führt den SOP-Deep-Research-Workflow aus."""

    def __init__(self, project_root: str = "."):
        self.project_root = Path(project_root)

    def fetch(self, video_url: str, output_path: str = "video_input_raw.txt") -> str:
        """Führt transcript_fetcher.py aus und liefert den Pfad zur Transkript-Datei."""
        fetcher = self.project_root / "tools" / "transcript_fetcher.py"
        if not fetcher.exists():
            raise FileNotFoundError("transcript_fetcher.py nicht gefunden.")
        result = subprocess.run(
            [sys.executable, str(fetcher), video_url, output_path],
            cwd=self.project_root,
            capture_output=True,
            text=True,
            check=True,
            timeout=120,
        )
        if "Fehler" in result.stdout:
            raise RuntimeError(result.stdout)
        return output_path

    @staticmethod
    def _semantic_harden(text: str) -> str:
        """Strip ASCII control chars (except whitespace) and normalize line endings."""
        cleaned = text.replace("\r\n", "\n").replace("\r", "\n")
        return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", cleaned)

    def analyze(self, transcript_path: str, source_url: str) -> ResearchResult:
        """Prüft Transkript nach semantischem Hardening auf Compliance und Sicherheit."""
        target = Path(transcript_path)
        if not target.is_file():
            raise FileNotFoundError(f"Transkript-Datei nicht gefunden: {transcript_path}")
        text = self._semantic_harden(target.read_text(encoding="utf-8"))
        engine = ComplianceEngine(source_url=source_url)
        compliance_result = engine.check(text)

        integrated = compliance_result.status == ComplianceStatus.GREEN

        return ResearchResult(
            source_url=source_url,
            transcript_path=transcript_path,
            compliance_result=compliance_result,
            integrated=integrated,
        )

    def run(self, video_url: str, output_path: str = "video_input_raw.txt") -> ResearchResult:
        """End-to-end Deep-Research-Workflow."""
        transcript_path = self.fetch(video_url, output_path)
        return self.analyze(transcript_path, video_url)

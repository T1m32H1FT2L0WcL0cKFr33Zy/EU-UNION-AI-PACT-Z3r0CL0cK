#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
transcript_fetcher.py

Holt YouTube-Transkripte (deutsch oder englisch) und speichert sie als
video_input_raw.txt für die Compliance-Pipeline.

Nutzung:
    python3 tools/transcript_fetcher.py [YOUTUBE_URL]

Rechtsrahmen: EU AI Act / DSA / HNOSS-Sicherheitskonstitution.
"""

import re
import sys
from pathlib import Path


def extract_video_id(video_url: str) -> str:
    """Extrahiert die YouTube-Video-ID aus einer URL."""
    patterns = [
        r"(?:v=|/v/|/embed/|/shorts/|youtu\.be/)([a-zA-Z0-9_-]{11})",
        r"^([a-zA-Z0-9_-]{11})$",
    ]
    for pattern in patterns:
        match = re.search(pattern, video_url)
        if match:
            return match.group(1)
    raise ValueError(f"Keine gültige YouTube-Video-ID in URL gefunden: {video_url}")


def get_transcript(video_url: str, output_path: str = "video_input_raw.txt") -> None:
    """Holt ein Transkript und schreibt es mit Zeitstempel in eine Datei."""
    try:
        from youtube_transcript_api import YouTubeTranscriptApi
    except ImportError as exc:
        print(
            "Fehler: 'youtube_transcript_api' ist nicht installiert. "
            "Installiere mit: pip install youtube-transcript-api"
        )
        raise exc

    video_id = extract_video_id(video_url)
    try:
        # youtube-transcript-api >= 1.0 verwendet `fetch` als Instanzmethode.
        transcript = YouTubeTranscriptApi().fetch(video_id, languages=["de", "en"]).to_raw_data()
    except Exception as exc:
        print(f"Fehler beim Abrufen des Transkripts: {exc}")
        raise

    full_text = "\n".join([f"[{t['start']:.2f}] {t['text']}" for t in transcript])

    out = Path(output_path)
    out.write_text(full_text, encoding="utf-8")
    print(f"Erfolg: Transkript für {video_id} wurde in {output_path} gespeichert.")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        output = sys.argv[2] if len(sys.argv) > 2 else "video_input_raw.txt"
        get_transcript(sys.argv[1], output)
    else:
        print("Bitte eine YouTube-URL angeben.")

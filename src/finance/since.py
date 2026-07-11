"""
since.py

Implementiert eine sichere, erklärbare "since"-Funktion für Finanz-Zeitreihen.

Hinweis: Der exakte Quellcode der in der Anfrage genannten "real since function"
liegt nicht vor (fehlende PDF/HTML/TXT/MD-Quellen). Diese Implementierung ist eine
Compliance-konforme, generische Interpretation als "since inception / since date"
-Kumulativrendite, wie sie in Finanz-Systemen üblich ist.

Rechtsrahmen: EU AI Act, DSA, HNOSS-Sicherheitskonstitution.
"""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import datetime


@dataclass
class SinceResult:
    """Ergebnis der since-Berechnung mit Erklärbarkeit."""

    reference_date: str
    reference_value: float
    current_date: str
    current_value: float
    cumulative_return: float
    annualized_return: float
    holding_period_days: int
    formula: str
    explanation: str


def since(
    series: Sequence[tuple[str, float]],
    reference_date: str,
    annualize: bool = True,
) -> SinceResult:
    """
    Berechnet die kumulative Rendite seit einem Referenzdatum.

    Args:
        series: Liste von (ISO-Datum, Wert)-Tupeln, sortiert nach Datum.
        reference_date: Referenzdatum (ISO-Format).
        annualize: Wenn True, wird auch die annualisierte Rendite berechnet.

    Returns:
        SinceResult mit allen Zwischenwerten und einer Erklärung.
    """
    if not series:
        raise ValueError("Zeitreihe darf nicht leer sein.")

    ref = next((item for item in series if item[0] == reference_date), None)
    if not ref:
        raise ValueError(
            f"Referenzdatum {reference_date} nicht in der Zeitreihe gefunden."
        )

    current = series[-1]
    ref_dt = datetime.fromisoformat(ref[0])
    cur_dt = datetime.fromisoformat(current[0])

    holding_days = (cur_dt - ref_dt).days
    if holding_days < 0:
        raise ValueError("Referenzdatum liegt nach dem aktuellsten Datum.")

    ref_value = float(ref[1])
    cur_value = float(current[1])

    if ref_value == 0:
        raise ValueError("Referenzwert darf nicht 0 sein (Division durch 0).")

    cumulative_return = (cur_value - ref_value) / ref_value

    annualized_return = 0.0
    if annualize and holding_days > 0:
        annualized_return = (1 + cumulative_return) ** (365 / holding_days) - 1

    formula = "cumulative_return = (current_value - reference_value) / reference_value"
    explanation = (
        f"Seit {reference_date} (Wert={ref_value}) bis {current[0]} (Wert={cur_value}) "
        f"beträgt die kumulative Rendite {cumulative_return:.6%} "
        f"über {holding_days} Tage. Annualisiert: {annualized_return:.6%}."
    )

    return SinceResult(
        reference_date=ref[0],
        reference_value=ref_value,
        current_date=current[0],
        current_value=cur_value,
        cumulative_return=cumulative_return,
        annualized_return=annualized_return,
        holding_period_days=holding_days,
        formula=formula,
        explanation=explanation,
    )


def since_inception(series: Sequence[tuple[str, float]]) -> SinceResult:
    """Kumulative Rendite seit dem ersten Datenpunkt."""
    if not series:
        raise ValueError("Zeitreihe darf nicht leer sein.")
    return since(series, reference_date=series[0][0])

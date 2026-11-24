# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
since.py

Implementiert eine sichere, erklärbare "since"-Funktion für Finanz-Zeitreihen.

Unterstützt zwei Modi:
- ``kind="price"`` (Default): Die Werte sind Preise/Indexstände. Die kumulative
  Rendite ergibt sich aus ``(current - reference) / reference``.
- ``kind="returns"`` (Periodenrenditen): Die Werte sind periodische Renditen (z. B.
  tägliche einfache Returns). Die kumulative compound Rendite ergibt sich aus
  ``(1 + r_i) * ... * (1 + r_n) - 1`` und wird über die Anzahl Tage annualisiert.

Rechtsrahmen: EU AI Act, DSA, HNOSS-Sicherheitskonstitution.
"""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import datetime


@dataclass
class SinceResult:
    """Ergebnis der since-Berechnung mit Erklärbarkeit."""

    kind: str
    reference_date: str
    reference_value: float
    current_date: str
    current_value: float
    cumulative_return: float
    annualized_return: float
    holding_period_days: int
    formula: str
    explanation: str


def _compute_returns_grosses(
    returns: Sequence[tuple[str, float]],
) -> tuple[list[float], list[str]]:
    """Berechnet die kumulierten Brutto-Growth-Faktoren für jede Periode."""
    grosses: list[float] = []
    dates: list[str] = []
    gross = 1.0
    for date, ret in returns:
        gross *= 1.0 + float(ret)
        grosses.append(gross)
        dates.append(date)
    return grosses, dates


def _parse_date(date_str: str) -> datetime:
    """Parst ein ISO-Datum und erlaubt sowohl Tages- als auch Zeitstempel-Format."""
    try:
        return datetime.fromisoformat(date_str)
    except ValueError as exc:
        raise ValueError(f"Ungültiges Datumsformat: {date_str}") from exc


def since(
    series: Sequence[tuple[str, float]],
    reference_date: str,
    *,
    kind: str = "price",
    annualize: bool = True,
) -> SinceResult:
    """
    Berechnet die kumulative Rendite seit einem Referenzdatum.

    Args:
        series: Liste von (ISO-Datum, Wert)-Tupeln, sortiert nach Datum.
        reference_date: Referenzdatum (ISO-Format).
        kind: "price" für Preis-/Indexreihen, "returns" für Periodenrenditen.
        annualize: Wenn True, wird auch die annualisierte Rendite berechnet.

    Returns:
        SinceResult mit allen Zwischenwerten und einer Erklärung.
    """
    if not series:
        raise ValueError("Zeitreihe darf nicht leer sein.")

    if kind not in {"price", "returns"}:
        raise ValueError("kind muss 'price' oder 'returns' sein.")

    if kind == "returns":
        formula = (
            "cumulative_return = (1 + r_i) * ... * (1 + r_n) - 1; "
            "annualized = (1 + cumulative_return) ** (365 / days) - 1"
        )
        grosses, dates = _compute_returns_grosses(series)
        try:
            ref_index = dates.index(reference_date)
        except ValueError as exc:
            raise ValueError(
                f"Referenzdatum {reference_date} nicht in der Zeitreihe gefunden."
            ) from exc

        ref_value = 1.0 if ref_index == 0 else grosses[ref_index - 1]
        cur_value = grosses[-1]
        current = (dates[-1], cur_value)
    else:
        formula = (
            "cumulative_return = (current_value - reference_value) / reference_value; "
            "annualized = (1 + cumulative_return) ** (365 / days) - 1"
        )
        ref = next((item for item in series if item[0] == reference_date), None)
        if not ref:
            raise ValueError(f"Referenzdatum {reference_date} nicht in der Zeitreihe gefunden.")
        ref_value = float(ref[1])
        current = series[-1]

    cur_value = float(current[1])
    ref_dt = _parse_date(reference_date)
    cur_dt = _parse_date(current[0])

    holding_days = (cur_dt - ref_dt).days
    if holding_days < 0:
        raise ValueError("Referenzdatum liegt nach dem aktuellsten Datum.")

    if ref_value == 0:
        raise ValueError("Referenzwert darf nicht 0 sein (Division durch 0).")

    cumulative_return = (cur_value - ref_value) / ref_value

    annualized_return = 0.0
    if annualize and holding_days > 0:
        if 1.0 + cumulative_return <= 0.0:
            annualized_return = -1.0
        else:
            annualized_return = float((1.0 + cumulative_return) ** (365 / holding_days) - 1.0)

    explanation = (
        f"Seit {reference_date} (Referenzwert={ref_value:.6f}) bis {current[0]} "
        f"(Endwert={cur_value:.6f}) beträgt die kumulative Rendite "
        f"{cumulative_return:.6%} über {holding_days} Tage. "
        f"Annualisiert: {annualized_return:.6%}."
    )

    return SinceResult(
        kind=kind,
        reference_date=reference_date,
        reference_value=ref_value,
        current_date=current[0],
        current_value=cur_value,
        cumulative_return=cumulative_return,
        annualized_return=annualized_return,
        holding_period_days=holding_days,
        formula=formula,
        explanation=explanation,
    )


def since_inception(series: Sequence[tuple[str, float]], *, kind: str = "price") -> SinceResult:
    """Kumulative Rendite seit dem ersten Datenpunkt."""
    if not series:
        raise ValueError("Zeitreihe darf nicht leer sein.")
    return since(series, reference_date=series[0][0], kind=kind)


def cumulative_return_from_returns(returns: Sequence[float]) -> float:
    """Kumulative compound Rendite aus einer Serie von Periodenrenditen."""
    if not returns:
        raise ValueError("Renditereihe darf nicht leer sein.")
    gross = 1.0
    for ret in returns:
        gross *= 1.0 + float(ret)
    return gross - 1.0


def annualized_return(total_return: float, days: int, trading_days: int = 365) -> float:
    """Annualisiert eine kumulative Rendite über eine Anzahl Tage."""
    if days <= 0:
        raise ValueError("days muss positiv sein.")
    base = 1.0 + total_return
    if base == 0.0:
        return -1.0
    if base < 0.0:
        return float("nan")
    return float(base ** (trading_days / days)) - 1.0

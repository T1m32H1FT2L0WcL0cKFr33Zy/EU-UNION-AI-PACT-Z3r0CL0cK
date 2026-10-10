#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Proof Tool – prüft Konzeptdokumente auf URL-Erreichbarkeit, Duplikate
und rechnerische Konsistenz der Finanzszenarien.

Subcommands:
    extract           URLs aus Markdown-Dateien extrahieren
    check             URLs per HTTP auf Erreichbarkeit prüfen
    verify-scenarios  Finanzszenarien aus dem MONEYFLUSS-Dokument verifizieren
    report            Vollständiger Prüflauf mit Report-Ausgabe
"""

from __future__ import annotations

import argparse
import csv
import ipaddress
import json
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass, asdict
from pathlib import Path
from urllib.parse import urlparse

try:
    import requests
except ImportError:  # pragma: no cover
    requests = None

URL_RE = re.compile(r'https?://[^\s)\]}>"“”]+')
TRAILING = '.,;:'
UA = {'User-Agent': 'proof-tool/1.0 (+url-verification)'}
MOCK_TLDS = ('.internal', '.local', '.test', '.example')
PLACEHOLDER_MARKERS = ('example.com', 'mock', '...')
TIMEOUT = 10
WORKERS = 16


@dataclass
class UrlEntry:
    url: str
    source: str
    line: int
    context: str = ''
    normalized: str = ''


@dataclass
class CheckResult:
    url: str
    status: int | None = None
    final_url: str = ''
    redirects: int = 0
    elapsed_ms: int = 0
    error: str = ''
    classification: str = 'unreachable'


def domain(url: str) -> str:
    return urlparse(url).netloc.lower().removeprefix('www.')


def normalize(url: str) -> str:
    p = urlparse(url.strip())
    scheme = (p.scheme or 'http').lower()
    host = p.netloc.lower().removeprefix('www.')
    path = p.path.rstrip('/')
    norm = f'{scheme}://{host}{path}'
    if p.query:
        norm += '?' + p.query
    return norm


def context_for(url: str, lines: list[str]) -> str:
    for i, line in enumerate(lines):
        if url in line:
            block = ' '.join(
                x.strip() for x in lines[max(0, i - 4):i + 3] if x.strip())
            match = re.search(r'Beschreibung\s*:\s*([^\n]+)', block, re.I)
            if match:
                return match.group(1).strip()
            if '|' in line:
                cells = [x.strip() for x in line.strip('|').split('|')]
                if len(cells) >= 3:
                    return cells[2].strip()
            return block[:220]
    return 'Im Export referenzierte Webadresse.'


def extract_urls(paths: list[Path]) -> tuple[list[UrlEntry], list[list[UrlEntry]], list[list[UrlEntry]]]:
    """Extrahiert URLs, dedupliziert exakt, liefert zudem Duplikat-Gruppen."""
    entries: list[UrlEntry] = []
    seen: set[str] = set()
    for path in paths:
        text = path.read_text(encoding='utf-8')
        lines = text.splitlines()
        for lineno, line in enumerate(lines, 1):
            for raw in URL_RE.findall(line):
                url = raw.rstrip(TRAILING)
                if url in seen:
                    continue
                seen.add(url)
                entries.append(UrlEntry(
                    url=url, source=str(path), line=lineno,
                    context=context_for(url, lines)))
    for e in entries:
        e.normalized = normalize(e.url)

    exact_dupes: dict[str, list[UrlEntry]] = {}
    norm_dupes: dict[str, list[UrlEntry]] = {}
    for e in entries:
        exact_dupes.setdefault(e.url, []).append(e)
        norm_dupes.setdefault(e.normalized, []).append(e)
    exact_groups = [v for v in exact_dupes.values() if len(v) > 1]
    norm_groups = [v for v in norm_dupes.values()
                   if len({x.url for x in v}) > 1]
    return entries, exact_groups, norm_groups


def is_mock_host(url: str) -> bool:
    host = urlparse(url).netloc.lower().split(':')[0]
    if host == 'localhost':
        return True
    if host.endswith(MOCK_TLDS):
        return True
    try:
        return ipaddress.ip_address(host).is_private
    except ValueError:
        return False


def is_placeholder(url: str) -> bool:
    low = url.lower()
    return any(m in low for m in PLACEHOLDER_MARKERS)


def check_url(url: str) -> CheckResult:
    res = CheckResult(url=url)
    low = url.lower()
    if is_placeholder(low):
        res.classification = 'placeholder'
        return res
    if is_mock_host(url):
        res.classification = 'mock'
        return res
    if requests is None:
        res.error = 'requests nicht installiert'
        res.classification = 'unreachable'
        return res
    start = time.monotonic()
    try:
        try:
            r = requests.head(url, timeout=TIMEOUT, allow_redirects=True,
                              headers=UA)
            if r.status_code in (405, 403, 501):
                raise requests.RequestException('HEAD nicht erlaubt')
        except requests.RequestException:
            r = requests.get(url, timeout=TIMEOUT, allow_redirects=True,
                             headers=UA, stream=True)
        res.elapsed_ms = int((time.monotonic() - start) * 1000)
        res.status = r.status_code
        res.final_url = r.url
        res.redirects = len(r.history)
        if 200 <= r.status_code < 300:
            orig_host = domain(url)
            final_host = domain(r.url)
            res.classification = ('redirect' if res.redirects and
                                  final_host != orig_host else 'ok')
        elif 400 <= r.status_code < 500:
            res.classification = 'client_error'
        elif r.status_code >= 500:
            res.classification = 'server_error'
        else:
            res.classification = 'redirect' if res.redirects else 'ok'
    except requests.RequestException as exc:
        res.elapsed_ms = int((time.monotonic() - start) * 1000)
        res.error = str(exc)[:300]
        res.classification = 'unreachable'
    return res


def check_all(entries: list[UrlEntry], offline: bool) -> list[CheckResult]:
    if offline:
        results = []
        for e in entries:
            r = CheckResult(url=e.url)
            if is_placeholder(e.url):
                r.classification = 'placeholder'
            elif is_mock_host(e.url):
                r.classification = 'mock'
            else:
                r.classification = 'skipped'
            results.append(r)
        return results
    results: dict[str, CheckResult] = {}
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = {pool.submit(check_url, e.url): e.url for e in entries}
        for fut in as_completed(futs):
            results[futs[fut]] = fut.result()
    return [results[e.url] for e in entries]


# ---------------------------------------------------------------- Szenarien

NUM_RE = re.compile(r'[\d.]+')


def parse_amount(cell: str) -> float | None:
    m = NUM_RE.search(cell)
    if not m:
        return None
    return float(m.group(0).replace('.', ''))


def parse_scenarios(path: Path) -> list[dict]:
    """Liest die Tabelle in Abschnitt '4. Finanzszenarien' ein."""
    text = path.read_text(encoding='utf-8')
    lines = text.splitlines()
    start = None
    for i, line in enumerate(lines):
        if re.match(r'^#{1,4}\s*.*Finanzszenarien', line):
            start = i
            break
    if start is None:
        return []
    rows = []
    for line in lines[start:]:
        s = line.strip()
        if s.startswith('#') and rows:
            break
        if not s.startswith('|') or '---' in s:
            if rows:
                break
            continue
        cells = [c.strip() for c in s.strip('|').split('|')]
        if not cells or cells[0].lower() in ('szenario', ''):
            continue
        nums = [parse_amount(c) for c in cells[1:5]]
        if any(n is None for n in nums):
            continue
        rows.append({
            'name': cells[0],
            'kreditvolumen': nums[0],
            'monatscashflow': nums[1],
            'jahresertraege': nums[2],
            'netto': nums[3],
        })
    return rows


@dataclass
class ScenarioCheck:
    name: str
    status: str  # pass | fail | warning
    detail: str


def verify_scenarios(rows: list[dict]) -> list[ScenarioCheck]:
    checks: list[ScenarioCheck] = []
    if not rows:
        return [ScenarioCheck('Szenarien gefunden', 'fail',
                              'Keine Szenario-Tabelle gefunden.')]
    checks.append(ScenarioCheck(
        'Szenarien gefunden', 'pass',
        f'{len(rows)} Szenario-Zeilen gelesen: ' +
        ', '.join(r['name'] for r in rows)))

    for r in rows:
        expected = r['monatscashflow'] - r['jahresertraege']
        ok = abs(expected - r['netto']) < 0.01
        checks.append(ScenarioCheck(
            f"Netto-Cashflow ({r['name']})", 'pass' if ok else 'fail',
            f"{r['monatscashflow']:,.0f} - {r['jahresertraege']:,.0f} = "
            f"{expected:,.0f}; angegeben: {r['netto']:,.0f}"
            .replace(',', '.')))

    ratios_j = [r['jahresertraege'] / r['kreditvolumen'] for r in rows]
    ratios_m = [r['monatscashflow'] / r['kreditvolumen'] for r in rows]
    j_ok = all(abs(x - 0.06) < 0.005 for x in ratios_j)
    m_ok = all(abs(x - 0.20) < 0.005 for x in ratios_m)
    checks.append(ScenarioCheck(
        'Jahreserträge/Kreditvolumen konstant ~6 %',
        'pass' if j_ok else 'fail',
        '; '.join(f"{r['name']}: {x:.1%}" for r, x in zip(rows, ratios_j))))
    checks.append(ScenarioCheck(
        'Monats-Cashflow/Kreditvolumen konstant ~20 %',
        'pass' if m_ok else 'fail',
        '; '.join(f"{r['name']}: {x:.1%}" for r, x in zip(rows, ratios_m))))
    checks.append(ScenarioCheck(
        'Perioden-Konsistenz', 'warning',
        'Die Tabelle subtrahiert Jahreserträge von einem Monats-Cashflow '
        '(Netto = Monats-Cashflow − Jahreserträge). Monats- und '
        'Jahreswerte werden vermischt; die Netto-Spalte ist damit '
        'rechnerisch konsistent, aber periodenfremd.'))
    return checks


# ----------------------------------------------------------------- Reports

CLS_LABELS = {
    'ok': 'OK (2xx)',
    'redirect': 'Redirect (anderer Host)',
    'client_error': 'Client-Fehler (4xx)',
    'server_error': 'Server-Fehler (5xx)',
    'unreachable': 'Nicht erreichbar',
    'mock': 'Mock/interne Adresse',
    'placeholder': 'Platzhalter',
    'skipped': 'Nicht geprüft (offline)',
}


def write_report(outdir: Path, entries, exact_groups, norm_groups,
                 results, checks, with_pdf: bool):
    outdir.mkdir(parents=True, exist_ok=True)
    by_url = {r.url: r for r in results}
    counts: dict[str, int] = {}
    for r in results:
        counts[r.classification] = counts.get(r.classification, 0) + 1

    md = []
    md.append('# Proof-Report: MONEYFLUSS-Konzeptdokumente\n')
    md.append('## Zusammenfassung\n')
    md.append(f'Geprüfte URLs (eindeutig): {len(entries)}\n')
    md.append('| Klasse | Anzahl |')
    md.append('|---|---:|')
    for cls, n in sorted(counts.items(), key=lambda kv: -kv[1]):
        md.append(f'| {CLS_LABELS.get(cls, cls)} | {n} |')
    md.append('')

    md.append('## Duplikate\n')
    md.append(f'Exakte Duplikat-Gruppen: {len(exact_groups)}')
    md.append(f'Normalisierte Duplikat-Gruppen: {len(norm_groups)}\n')
    if exact_groups:
        md.append('### Exakte Duplikate\n')
        for g in exact_groups:
            locs = '; '.join(f'{e.source}:{e.line}' for e in g)
            md.append(f'- {g[0].url} ({len(g)}x): {locs}')
        md.append('')
    if norm_groups:
        md.append('### Normalisierte Duplikate (www./Schema/Slash)\n')
        for g in norm_groups:
            variants = ', '.join(sorted({e.url for e in g}))
            locs = '; '.join(f'{e.source}:{e.line}' for e in g)
            md.append(f'- {variants} — {locs}')
        md.append('')

    md.append('## Finanzszenarien (Abschnitt 4)\n')
    md.append('| Prüfung | Ergebnis | Details |')
    md.append('|---|---|---|')
    label = {'pass': 'PASS', 'fail': 'FAIL', 'warning': 'WARNUNG'}
    for c in checks:
        md.append(f'| {c.name} | {label.get(c.status, c.status)} | '
                  f'{c.detail.replace("|", "/")} |')
    md.append('')

    md.append('## URL-Tabelle\n')
    md.append('| Nr | URL | Domain | Status | Final-URL | Klasse | Quelle:Zeile |')
    md.append('|---:|---|---|---|---|---|---|')
    for i, e in enumerate(entries, 1):
        r = by_url.get(e.url, CheckResult(url=e.url))
        md.append(
            f'| {i} | {e.url} | {domain(e.url)} | '
            f'{r.status if r.status is not None else "-"} | '
            f'{r.final_url or "-"} | {r.classification} | '
            f'{Path(e.source).name}:{e.line} |')
    md.append('')
    (outdir / 'report.md').write_text('\n'.join(md), encoding='utf-8')

    data = {
        'summary': {'total_urls': len(entries), 'counts': counts,
                    'exact_dupe_groups': len(exact_groups),
                    'normalized_dupe_groups': len(norm_groups)},
        'duplicates': {
            'exact': [[asdict(e) for e in g] for g in exact_groups],
            'normalized': [[asdict(e) for e in g] for g in norm_groups],
        },
        'scenario_checks': [asdict(c) for c in checks],
        'urls': [{**asdict(e), 'check': asdict(by_url[e.url])}
                 for e in entries],
    }
    (outdir / 'report.json').write_text(
        json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')

    with open(outdir / 'urls.csv', 'w', newline='', encoding='utf-8') as fh:
        w = csv.writer(fh, delimiter=';')
        w.writerow(['Nr', 'URL', 'Domain', 'Status', 'Final-URL',
                    'Klasse', 'Quelle', 'Zeile', 'Kontext'])
        for i, e in enumerate(entries, 1):
            r = by_url[e.url]
            w.writerow([i, e.url, domain(e.url),
                        r.status or '', r.final_url, r.classification,
                        e.source, e.line, e.context])

    if with_pdf:
        try:
            from reportlab.lib.pagesizes import A4, landscape
            from reportlab.lib.units import mm
            from reportlab.pdfgen import canvas
        except ImportError:
            print('reportlab nicht installiert - PDF wird übersprungen',
                  file=sys.stderr)
            return
        pdf_path = str(outdir / 'report.pdf')
        c = canvas.Canvas(pdf_path, pagesize=landscape(A4))
        width, height = landscape(A4)
        y = height - 15 * mm
        c.setFont('Helvetica-Bold', 14)
        c.drawString(15 * mm, y, 'Proof-Report: MONEYFLUSS-Konzeptdokumente')
        y -= 8 * mm
        c.setFont('Helvetica', 9)
        for cls, n in sorted(counts.items(), key=lambda kv: -kv[1]):
            c.drawString(15 * mm, y, f'{CLS_LABELS.get(cls, cls)}: {n}')
            y -= 5 * mm
        y -= 4 * mm
        c.setFont('Helvetica-Bold', 10)
        c.drawString(15 * mm, y, 'Finanzszenarien')
        y -= 5 * mm
        c.setFont('Helvetica', 8)
        for chk in checks:
            line = f"[{chk.status.upper()}] {chk.name}: {chk.detail}"[:160]
            c.drawString(15 * mm, y, line)
            y -= 4.5 * mm
        y -= 4 * mm
        c.setFont('Helvetica-Bold', 10)
        c.drawString(15 * mm, y, 'URL-Tabelle')
        y -= 5 * mm
        c.setFont('Courier', 6.5)
        for i, e in enumerate(entries, 1):
            r = by_url[e.url]
            line = (f'{i:>3} {e.url[:70]:<70} {str(r.status or "-"):>4} '
                    f'{r.classification:<12} {Path(e.source).name}:{e.line}')
            if y < 15 * mm:
                c.showPage()
                c.setFont('Courier', 6.5)
                y = height - 15 * mm
            c.drawString(15 * mm, y, line[:170])
            y -= 3.6 * mm
        c.save()


def md_files(args) -> list[Path]:
    return [Path(p) for p in args.files]


def main(argv=None):
    ap = argparse.ArgumentParser(
        prog='proof_tool',
        description='Prüft Konzeptdokumente: URLs, Duplikate, Szenarien.')
    sub = ap.add_subparsers(dest='cmd', required=True)
    for name in ('extract', 'check', 'verify-scenarios', 'report'):
        p = sub.add_parser(name)
        p.add_argument('files', nargs='+', help='Markdown-Dateien')
        if name == 'report':
            p.add_argument('--out', required=True)
            p.add_argument('--pdf', action='store_true')
        p.add_argument('--offline', action='store_true')
        p.add_argument('--no-fail', action='store_true')
    args = ap.parse_args(argv)

    paths = md_files(args)
    entries, exact_groups, norm_groups = extract_urls(paths)

    findings = 0
    if args.cmd == 'extract':
        for e in entries:
            print(f'{e.source}:{e.line}: {e.url}')
        print(f'\n{len(entries)} eindeutige URLs, '
              f'{len(exact_groups)} exakte Duplikat-Gruppen, '
              f'{len(norm_groups)} normalisierte Duplikat-Gruppen')
        findings = len(exact_groups) + len(norm_groups)
    elif args.cmd in ('check', 'report'):
        results = check_all(entries, args.offline)
        scenario_rows = []
        checks = []
        for p in paths:
            if 'MONEYFLUSS' in p.name:
                scenario_rows = parse_scenarios(p)
                checks = verify_scenarios(scenario_rows)
                break
        if args.cmd == 'check':
            for r in results:
                print(f'{r.classification:<14} {r.status or "-":>4} '
                      f'{r.elapsed_ms:>6}ms {r.url}'
                      + (f' -> {r.final_url}' if r.redirects else '')
                      + (f' [{r.error}]' if r.error else ''))
        else:
            write_report(Path(args.out), entries, exact_groups,
                         norm_groups, results, checks, args.pdf)
            counts = {}
            for r in results:
                counts[r.classification] = counts.get(r.classification, 0) + 1
            print('Report geschrieben nach', args.out)
            for cls, n in sorted(counts.items()):
                print(f'  {cls}: {n}')
        findings += (len(exact_groups) + len(norm_groups)
                     + sum(1 for r in results if r.classification in
                           ('unreachable', 'placeholder')))
    elif args.cmd == 'verify-scenarios':
        for p in paths:
            rows = parse_scenarios(p)
            if not rows:
                continue
            for c in verify_scenarios(rows):
                print(f'[{c.status.upper():<7}] {c.name}: {c.detail}')
            findings += sum(1 for c in verify_scenarios(rows)
                            if c.status == 'fail')
    return 0 if (findings == 0 or args.no_fail) else 1


if __name__ == '__main__':
    sys.exit(main())

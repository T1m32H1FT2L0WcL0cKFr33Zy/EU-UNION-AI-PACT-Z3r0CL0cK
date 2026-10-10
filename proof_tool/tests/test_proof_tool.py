# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import proof_tool as pt

INPUT = Path(__file__).resolve().parent.parent / 'input'
MONEYFLUSS = next(INPUT.glob('MONEYFLUSS*'))


def write(tmp_path, name, text):
    p = tmp_path / name
    p.write_text(text, encoding='utf-8')
    return p


def test_extract_dedupe_order(tmp_path):
    f = write(tmp_path, 'a.md',
              'Siehe https://b.example/2 und https://a.example/1. '
              'Nochmal https://b.example/2.\nhttps://c.example/3, Ende\n')
    entries, exact, norm = pt.extract_urls([f])
    assert [e.url for e in entries] == [
        'https://b.example/2', 'https://a.example/1', 'https://c.example/3']
    assert [e.line for e in entries] == [1, 1, 2]
    assert exact == [] and norm == []


def test_trailing_punct_stripped(tmp_path):
    f = write(tmp_path, 'a.md', 'Link: https://x.example/path. Naechster\n')
    entries, _, _ = pt.extract_urls([f])
    assert entries[0].url == 'https://x.example/path'


def test_normalized_dupes(tmp_path):
    f = write(tmp_path, 'a.md',
              'https://flashbots.net/x\nhttps://www.flashbots.net/x\n'
              'http://EXAMPLE.COM/A/\nhttp://example.com/A\n')
    entries, exact, norm = pt.extract_urls([f])
    assert len(entries) == 4
    assert len(norm) == 2
    variants = {tuple(sorted({e.url for e in g})) for g in norm}
    assert ('https://flashbots.net/x', 'https://www.flashbots.net/x') in variants


def test_context_table_cell3(tmp_path):
    f = write(tmp_path, 'a.md',
              '| 1 | [https://a.example](https://a.example) | a.example | '
              'Kontexttext |\n')
    entries, _, _ = pt.extract_urls([f])
    assert entries[0].context == 'a.example'


def test_classification_mock_placeholder():
    assert pt.check_url('https://api.internal/x').classification == 'mock'
    assert pt.check_url('http://localhost:8080').classification == 'mock'
    assert pt.check_url('http://192.168.1.1/x').classification == 'mock'
    assert pt.check_url('https://foo.example.com/').classification == 'placeholder'
    assert pt.check_url('https://MOCK.dev/x').classification == 'placeholder'


def test_check_offline_no_network(tmp_path):
    f = write(tmp_path, 'a.md', 'https://www.microsoft.com/en-us/business\n')
    entries, _, _ = pt.extract_urls([f])
    results = pt.check_all(entries, offline=True)
    assert results[0].classification == 'skipped'


def test_check_ok_and_redirect(monkeypatch):
    class R:
        def __init__(self, code, url, hist):
            self.status_code, self.url, self.history = code, url, hist
    def fake_head(url, **kw):
        return R(200, url, [])
    monkeypatch.setattr(pt.requests, 'head', fake_head)
    assert pt.check_url('https://a.realhost.org/x').classification == 'ok'

    def redirecting(url, **kw):
        return R(200, 'https://other.realhost.org/y', [object()])
    monkeypatch.setattr(pt.requests, 'head', redirecting)
    assert pt.check_url('https://a.realhost.org/x').classification == 'redirect'


def test_check_4xx_5xx_and_error(monkeypatch):
    class R:
        def __init__(self, code):
            self.status_code, self.url, self.history = code, '', []
    monkeypatch.setattr(pt.requests, 'head',
                        lambda url, **kw: R(404))
    assert pt.check_url('https://a.realhost.org/x').classification == 'client_error'
    monkeypatch.setattr(pt.requests, 'head',
                        lambda url, **kw: R(503))
    assert pt.check_url('https://a.realhost.org/x').classification == 'server_error'

    def boom(url, **kw):
        raise pt.requests.ConnectionError('dns fail')
    monkeypatch.setattr(pt.requests, 'head', boom)
    monkeypatch.setattr(pt.requests, 'get', boom)
    r = pt.check_url('https://a.realhost.org/x')
    assert r.classification == 'unreachable' and r.error


def test_scenario_parser_real_doc():
    rows = pt.parse_scenarios(MONEYFLUSS)
    assert [r['name'] for r in rows] == ['Basis', 'Optimiert', 'Aggressiv']
    assert rows[0]['kreditvolumen'] == 5_000_000
    assert rows[0]['netto'] == 700_000


def test_scenario_checks_real_doc():
    rows = pt.parse_scenarios(MONEYFLUSS)
    checks = pt.verify_scenarios(rows)
    by_name = {c.name: c for c in checks}
    assert by_name['Netto-Cashflow (Basis)'].status == 'pass'
    assert by_name['Perioden-Konsistenz'].status == 'warning'
    fails = [c for c in checks if c.status == 'fail']
    assert fails == []


def test_report_md_offline(tmp_path):
    out = tmp_path / 'out'
    pt.main(['report', str(MONEYFLUSS), '--out', str(out),
                  '--offline'])
    assert (out / 'report.md').exists()
    assert (out / 'report.json').exists()
    assert (out / 'urls.csv').exists()
    text = (out / 'report.md').read_text(encoding='utf-8')
    assert '## Zusammenfassung' in text
    assert '## URL-Tabelle' in text
    assert '## Finanzszenarien' in text

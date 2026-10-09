# Finance Systems Compliance

Complete build and audit toolkit for the Finance Systems Compliance project.

## Quick start

```bash
python -m pip install -e .
python tools/build_complete.py
python -m pytest -q
python -m ruff check src tests tools
python -m mypy src
python tools/health_check.py --json
```

## Structure

- `src/finance/` — domain modules and `CompleteBuild`
- `src/compliance/` — EU Act and compliance checks
- `tools/` — report and health-check scripts
- `docs/` — generated HTML and JSON reports
- `logs/` — generated decision log

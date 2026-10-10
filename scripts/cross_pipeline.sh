#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Cross Pipeline — verbindet die 3 Clones desselben Repos:
#
#     Settings  ──►  Push  ──►  origin  ──►  Persistent
#
#   Settings    : Quelle der Wahrheit für den Settings-/Governance-Layer
#   Push        : aktiver Arbeits-Clone, der nach origin/main pusht
#   Persistent  : dauerhafter Mirror/Backup, immer auf origin/main
#
# Stages:
#   0. preflight     — alle 3 Clones + rsync vorhanden
#   1. sync-settings — Settings-Layer aus Settings-Clone nach Push-Clone
#   2. gates         — 7 Quality Gates im Push-Clone (fail-fast)
#   3. regenerate    — index + provenance neu generieren + verifizieren
#   4. push          — Push-Clone -> origin/main (nur bei Änderungen)
#   5. persistent    — Persistent-Clone auf origin/main spiegeln (Backup)
#
# Eigenschaften:
#   * idempotent  — mehrfaches Ausführen ist sicher; ohne Änderungen kein Commit
#   * fail-fast   — ein fehlgeschlagenes Gate stoppt die Pipeline
#   * dry-run     — CROSS_DRY_RUN=1 ./scripts/cross_pipeline.sh
#
# Pfade (per Umgebungsvariable überschreibbar):
#   CROSS_PUSH_CLONE        (Default: /tmp/eu-ai-pact)
#   CROSS_SETTINGS_CLONE    (Default: /tmp/eu-ai-pact-settings)
#   CROSS_PERSISTENT_CLONE  (Default: /tmp/eu-ai-pact-persistent)
#   CROSS_BRANCH            (Default: main)
# ==============================================================================
set -euo pipefail

# --- Konfiguration -----------------------------------------------------------
PUSH_CLONE="${CROSS_PUSH_CLONE:-/tmp/eu-ai-pact}"
SETTINGS_CLONE="${CROSS_SETTINGS_CLONE:-/tmp/eu-ai-pact-settings}"
PERSISTENT_CLONE="${CROSS_PERSISTENT_CLONE:-/tmp/eu-ai-pact-persistent}"
DRY_RUN="${CROSS_DRY_RUN:-0}"
BRANCH="${CROSS_BRANCH:-main}"

# Settings-Layer: Pfade, für die der Settings-Clone die Quelle der Wahrheit ist.
# (Kein --delete beim Sync — es wird nur hinzugefügt/überschrieben, nie gelöscht.)
SETTINGS_PATHS=(
  ".github"
  "LICENSE"
  "LICENSE.md"
  "NOTICE"
  "PATENT.md"
  "PATENTS.md"
  "PROTECTION-DECLARATION.md"
  "SYSTEM_CONSTITUTION.md"
  "commitlint.config.js"
  "thunder.config.json"
  "claude_desktop_config.json"
  ".pre-commit-config.yaml"
)

# --- Helfer -------------------------------------------------------------------
C_CYAN=$'\033[1;36m'; C_GREEN=$'\033[1;32m'; C_YELLOW=$'\033[1;33m'; C_RED=$'\033[1;31m'; C_RESET=$'\033[0m'
log()  { echo "${C_CYAN}[cross-pipeline]${C_RESET} $*"; }
ok()   { echo "${C_GREEN}  ✓${C_RESET} $*"; }
warn() { echo "${C_YELLOW}  ⚠${C_RESET} $*"; }
die()  { echo "${C_RED}  ✗ $*${C_RESET}" >&2; exit 1; }
run()  { if [[ "$DRY_RUN" == "1" ]]; then echo "  [dry-run] $*"; else "$@"; fi; }

# --- Stage 0: Preflight -------------------------------------------------------
log "Stage 0: Preflight"
[[ "$DRY_RUN" == "1" ]] && warn "DRY-RUN Modus aktiv (keine Schreib-/Push-Operationen)"
for c in "$PUSH_CLONE" "$SETTINGS_CLONE" "$PERSISTENT_CLONE"; do
  [[ -d "$c/.git" ]] || die "Clone fehlt: $c"
  ok "$(basename "$c") @ $(git -C "$c" rev-parse --short HEAD)"
done
command -v rsync >/dev/null 2>&1 || die "rsync ist nicht installiert"

# --- Stage 1: Settings -> Push ------------------------------------------------
log "Stage 1: Sync Settings-Layer (Settings -> Push)"
# 1a) Settings-Clone frischen auf, wenn er sauber ist (keine lokalen Edits).
#     Verhindert, dass ein veralteter Settings-Clone Push-Settings regressiert.
if [[ "$DRY_RUN" != "1" ]]; then
  if [[ -z "$(git -C "$SETTINGS_CLONE" status --porcelain)" ]]; then
    git -C "$SETTINGS_CLONE" fetch origin "$BRANCH" --quiet
    git -C "$SETTINGS_CLONE" reset --hard "origin/$BRANCH" --quiet
    ok "Settings-Clone auf origin/$BRANCH aktualisiert (sauber)"
  else
    warn "Settings-Clone hat lokale Änderungen — werden in Push gesynct"
  fi
fi
# 1b) Settings-Layer nach Push spiegeln (einweg, ohne --delete).
synced=0
for p in "${SETTINGS_PATHS[@]}"; do
  src="$SETTINGS_CLONE/$p"; dst="$PUSH_CLONE/$p"
  [[ -e "$src" ]] || continue
  if ! diff -rq "$src" "$dst" >/dev/null 2>&1; then
    log "  sync: $p"
    if [[ -d "$src" ]]; then
      run rsync -a "$src/" "$dst/"
    else
      run cp -f "$src" "$dst"
    fi
    synced=1
  fi
done
[[ "$synced" == "0" ]] && ok "Settings-Layer bereits synchron"

# --- Stage 2: 7 Quality Gates (Push-Clone) -----------------------------------
log "Stage 2: 7 Quality Gates (Push-Clone)"
cd "$PUSH_CLONE"
[[ -f .venv/bin/activate ]] || die "venv fehlt in $PUSH_CLONE (.venv/bin/activate)"
# shellcheck disable=SC1091
source .venv/bin/activate
# Kommandos sind statisch (keine Benutzereingabe) — eval ist hier sicher.
gates=(
  "python tools/anchor_check.py"
  "python src/compliance/eu_act_check.py ."
  "python -m ruff check src tests tools"
  "python -m ruff format --check src tests tools"
  "python -m mypy src"
  "python -m pytest -q"
  "python tools/decouple_check.py"
)
i=0
for g in "${gates[@]}"; do
  i=$((i + 1))
  log "  Gate $i/7: $g"
  if [[ "$DRY_RUN" == "1" ]]; then
    echo "  [dry-run] $g"
    continue
  fi
  eval "$g" || die "Gate $i/7 fehlgeschlagen: $g"
done
ok "alle 7 Gates PASS"

# --- Stage 3: Regenerate index + provenance ----------------------------------
log "Stage 3: Regenerate index + provenance"
if [[ "$DRY_RUN" != "1" ]]; then
  python tools/index_builder.py >/dev/null
  python tools/provenance.py >/dev/null
  python tools/provenance.py --root . --verify >/dev/null
fi
ok "Artifakte regeneriert + Provenienz verifiziert"

# --- Stage 4: Push -> origin --------------------------------------------------
log "Stage 4: Push -> origin/$BRANCH"
cd "$PUSH_CLONE"
git add -A
if git diff --cached --quiet; then
  ok "nichts zu committen (bereits synchron)"
else
  run git commit -m "chore(cross): sync settings-layer + regenerate artifacts

Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>"
  run git push origin "$BRANCH"
fi

# --- Stage 5: origin -> Persistent (Mirror/Backup) ---------------------------
log "Stage 5: Persistent-Clone auf origin/$BRANCH spiegeln"
cd "$PERSISTENT_CLONE"
git fetch origin "$BRANCH" --quiet
run git reset --hard "origin/$BRANCH"
ok "Persistent-Clone @ $(git rev-parse --short HEAD)"

log "${C_GREEN}✅ Cross Pipeline abgeschlossen${C_RESET}"

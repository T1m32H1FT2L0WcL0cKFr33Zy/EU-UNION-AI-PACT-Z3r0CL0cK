#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Tinkerbell reference pipeline: validate, prepare, apply, verify
set -Eeuo pipefail
IFS=$'\n\t'

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MANIFEST_DIR="$ROOT_DIR/manifests"
AUDIT_DIR="$ROOT_DIR/audit"
ENV_FILE="${ENV_FILE:-$ROOT_DIR/.env}"
ACTION="${1:-validate}"

log() { printf '[%s] %s\n' "$(date -u +%FT%TZ)" "$*"; }
die() { printf '[ERROR] %s\n' "$*" >&2; exit 1; }
need() { command -v "$1" >/dev/null 2>&1 || die "Benötigtes Programm fehlt: $1"; }

load_config() {
  [[ -f "$ENV_FILE" ]] || die "Konfiguration fehlt: $ENV_FILE (siehe .env.example)"
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  : "${NAMESPACE:=tinkerbell}"
  : "${HARDWARE_NAME:?HARDWARE_NAME fehlt}"
  : "${AGENT_ID:?AGENT_ID fehlt (normalerweise die PXE-MAC)}"
  : "${TARGET_MAC:?TARGET_MAC fehlt}"
  : "${TARGET_IP:?TARGET_IP fehlt}"
  : "${TARGET_GATEWAY:?TARGET_GATEWAY fehlt}"
  : "${TARGET_NETMASK:?TARGET_NETMASK fehlt}"
  : "${DISK_DEVICE:?DISK_DEVICE fehlt; wird bei image2disk überschrieben}"
  : "${ARTIFACT_URL:?ARTIFACT_URL fehlt}"
  : "${TEMPLATE_NAME:=ubuntu-image-install}"
  : "${WORKFLOW_NAME:=${HARDWARE_NAME}-workflow}"
  : "${IMAGE_ACTION:=quay.io/tinkerbell/actions/image2disk:v1.0.0}"
  [[ "$TARGET_MAC" =~ ^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$ ]] || die "TARGET_MAC ist keine MAC-Adresse"
  [[ "$TARGET_IP" =~ ^[0-9.]+$ ]] || die "TARGET_IP ist keine IPv4-Adresse"
  [[ "$DISK_DEVICE" == /dev/* ]] || die "DISK_DEVICE muss unter /dev liegen"
  [[ "$ARTIFACT_URL" =~ ^https?:// ]] || die "ARTIFACT_URL muss http(s) verwenden"
}

render() {
  mkdir -p "$MANIFEST_DIR" "$AUDIT_DIR"
  cat > "$MANIFEST_DIR/hardware.yaml" <<EOF
apiVersion: tinkerbell.org/v1alpha1
kind: Hardware
metadata:
  name: ${HARDWARE_NAME}
  namespace: ${NAMESPACE}
spec:
  agentID: "${AGENT_ID}"
  disks:
    - device: "${DISK_DEVICE}"
  interfaces:
    - dhcp:
        arch: x86_64
        hostname: "${HARDWARE_NAME}"
        ip:
          address: "${TARGET_IP}"
          gateway: "${TARGET_GATEWAY}"
          netmask: "${TARGET_NETMASK}"
        mac: "${TARGET_MAC}"
        name_servers:
          - 1.1.1.1
          - 8.8.8.8
        uefi: true
      netboot:
        allowPXE: true
EOF
  cat > "$MANIFEST_DIR/template.yaml" <<EOF
apiVersion: tinkerbell.org/v1alpha1
kind: Template
metadata:
  name: ${TEMPLATE_NAME}
  namespace: ${NAMESPACE}
spec:
  data: |
    name: ${TEMPLATE_NAME}
    version: "0.1"
    global_timeout: 9800
    tasks:
      - name: install-os
        worker: "{{.device_1}}"
        volumes:
          - /dev:/dev
          - /dev/console:/dev/console
        actions:
          - name: stream-image
            image: ${IMAGE_ACTION}
            timeout: 9600
            environment:
              DEST_DISK: "${DISK_DEVICE}"
              IMG_URL: "${ARTIFACT_URL}"
              COMPRESSED: "true"
EOF
  cat > "$MANIFEST_DIR/workflow.yaml" <<EOF
apiVersion: tinkerbell.org/v1alpha1
kind: Workflow
metadata:
  name: ${WORKFLOW_NAME}
  namespace: ${NAMESPACE}
spec:
  templateRef: ${TEMPLATE_NAME}
  hardwareRef: ${HARDWARE_NAME}
  hardwareMap:
    device_1: "${TARGET_MAC}"
EOF
  sha256sum "$MANIFEST_DIR"/*.yaml > "$AUDIT_DIR/manifest-sha256.txt"
  log "Manifests erzeugt in $MANIFEST_DIR"
}

validate() {
  need kubectl; load_config; render
  kubectl apply --dry-run=client -f "$MANIFEST_DIR" >/dev/null
  if kubectl apply --dry-run=server -f "$MANIFEST_DIR" >/dev/null 2>&1; then
    log "Client- und Server-Dry-Run erfolgreich"
  else
    log "Client-Dry-Run erfolgreich; Server-Dry-Run nicht verfügbar oder CRDs fehlen"
  fi
  log "Keine Änderung am Cluster durchgeführt"
}

apply_all() {
  validate
  [[ "${APPLY:-0}" == 1 ]] || die "Sicherheitsstopp: Für echte Änderungen APPLY=1 setzen"
  kubectl apply -f "$MANIFEST_DIR/hardware.yaml"
  kubectl apply -f "$MANIFEST_DIR/template.yaml"
  kubectl apply -f "$MANIFEST_DIR/workflow.yaml"
  date -u +%FT%TZ > "$AUDIT_DIR/applied-at.txt"
  log "Hardware, Template und Workflow angewendet; Status mit verify prüfen"
}

verify() {
  need kubectl; load_config
  kubectl get hardware "$HARDWARE_NAME" -n "$NAMESPACE" -o yaml
  kubectl get template "$TEMPLATE_NAME" -n "$NAMESPACE" -o yaml
  kubectl get workflow "$WORKFLOW_NAME" -n "$NAMESPACE" -o yaml
}

case "$ACTION" in
  validate|prepare) validate ;;
  apply) apply_all ;;
  verify) verify ;;
  *) die "Verwendung: $0 {validate|prepare|apply|verify}" ;;
esac

#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Virtual Pre-Boot test: QEMU + OVMF/UEFI HTTP-Boot smoke test.
# Same contract as real hardware — validates the netboot chain before
# any BIOS is touched. Requires: qemu-system-x86_64, OVMF firmware,
# a running netboot server (BOOT_URL).
#
#   BOOT_URL=http://10.0.2.2:8081/freezy.ipxe scripts/virt-preboot.sh
set -euo pipefail
OVMF="${OVMF_PATH:-/usr/share/OVMF/OVMF_CODE.fd}"
BOOT_URL="${BOOT_URL:-http://10.0.2.2:8081/freezy.ipxe}"
DISK_IMG="${1:-/tmp/freezy-preboot.qcow2}"

command -v qemu-system-x86_64 >/dev/null || {
  echo "qemu-system-x86_64 missing — sudo apt install qemu-system ovmf"; exit 1; }
[ -f "$OVMF" ] || { echo "OVMF missing at $OVMF (OVMF_PATH=...)"; exit 1; }
[ -f "$DISK_IMG" ] || qemu-img create -f qcow2 "$DISK_IMG" 2G >/dev/null

KVM=""
if [ -w /dev/kvm ]; then KVM="-enable-kvm"; else
  echo "[virt-preboot] kein KVM-Zugriff — TCG-Modus (langsamer, ok)"
fi
echo "[virt-preboot] UEFI HTTP boot test -> $BOOT_URL"
# Hinweis: QEMU-slirp kann den NBP nicht per HTTP laden (PXE erwartet
# TFTP). Erfolgskriterium hier: UEFI startet PXE, bekommt DHCP-Lease,
# löst den bootfile-Fetch aus. Voller Fetch-Test braucht echtes
# dnsmasq/Kea im DEV-Segment (siehe RECOVERY_PLAYBOOK L0).
exec qemu-system-x86_64 \
  -bios "$OVMF" \
  -m 2048 $KVM \
  -netdev user,id=n1,bootfile="$BOOT_URL" \
  -device virtio-net-pci,netdev=n1 \
  -drive file="$DISK_IMG",format=qcow2,if=virtio \
  -boot order=n \
  -display none -serial mon:stdio

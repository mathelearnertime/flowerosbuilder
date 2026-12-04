#!/usr/bin/env bash
set -euo pipefail
if [[ $# -ne 2 ]]; then
  echo "Usage: $0 /path/to/live-image-amd64.hybrid.iso /dev/sdX"
  echo "WARNING: the USB target will be erased."
  exit 2
fi
ISO="$1"; TARGET="$2"
[[ -f "$ISO" ]] || { echo "ISO not found: $ISO"; exit 1; }
[[ -b "$TARGET" ]] || { echo "Target must be a whole disk device, e.g. /dev/sdX"; exit 1; }
echo "About to ERASE $TARGET. Confirm the device carefully."
read -r -p "Type ERASE to continue: " answer
[[ "$answer" == "ERASE" ]] || exit 1
sudo dd if="$ISO" of="$TARGET" bs=4M status=progress conv=fsync
sync
echo "USB created. Safely eject it before booting."

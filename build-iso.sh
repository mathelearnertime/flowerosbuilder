
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v lb >/dev/null 2>&1; then
  echo "live-build is missing. Install it with:"
  echo "  sudo apt update && sudo apt install live-build debootstrap xorriso"
  exit 1
fi

sudo lb clean --purge || true

chmod +x config/hooks/live/0100-flower-setup.hook.chroot

sudo lb config \
  --mode debian \
  --distribution trixie \
  --architectures amd64 \
  --binary-images iso-hybrid \
  --archive-areas "main contrib non-free non-free-firmware" \
  --mirror-chroot-security "http://security.debian.org/debian-security" \
  --mirror-binary-security "http://security.debian.org/debian-security" \
  --debian-installer false \
  --bootappend-live "boot=live components username=flower hostname=flower-os"

sudo lb build

echo
echo "Build finished. Look for live-image-amd64.hybrid.iso in this folder."

# FL0W3R OS — dual-boot installer build source

This package is an updated build source for a Debian 13-based FL0W3R live system with the Calamares graphical installer included. It preserves the supplied FL0W3R browser/site files and adds an installer launch shortcut.

**This is not a compiled ISO and it is not a one-click Windows installer.** Build and test the ISO in VirtualBox first. The Windows 11 dual-boot guide explains the intended manual partitioning workflow and the partitions that must remain untouched.

Read `DUAL-BOOT-WINDOWS11.md` before building or installing.

## Build from Windows without Debian/VirtualBox

See `WINDOWS-CLOUD-BUILD.md`. The included GitHub Actions workflow builds the ISO on a temporary GitHub-hosted Ubuntu runner. This avoids installing Linux tools on your Windows PC. A successful build does **not** prove the installer is safe for a real dual-boot installation; test and validate it before touching the physical SSD.

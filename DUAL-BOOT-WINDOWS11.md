# FL0W3R OS dual-boot preparation for Windows 11 (UEFI)

## What this build adds
- Debian 13 (Trixie) base.
- The original FL0W3R web files are kept under `/opt/flower/site`.
- Chromium launches the existing FL0W3R interface.
- Calamares graphical installer is included.
- Openbox has a global installer shortcut: **Ctrl+Alt+I**.
- Right-click the desktop background for the FL0W3R OS menu.

## IMPORTANT: this is not yet a tested installer ISO
This ZIP is the source/build configuration. It does not contain a compiled ISO. Build it and test it in a virtual machine before considering installation on the Windows PC. Do not run an installer against the physical Windows SSD from a VM.

## Build the ISO
Use a Debian 13 (Trixie) amd64 machine/VM with internet access and at least 30 GB free:
```bash
sudo apt update
sudo apt install live-build debootstrap xorriso
```
Then in this folder:
```bash
chmod +x build-iso.sh config/hooks/live/0100-flower-setup.hook.chroot
./build-iso.sh
```
Expected output: `live-image-amd64.hybrid.iso`.

## Windows 11 dual-boot plan — do not automate partitioning
Your screenshot showed one 100 MB EFI System Partition, a 930.53 GB NTFS C: partition, and an 888 MB Recovery partition. The safe plan is to leave the EFI and Recovery partitions intact and create unallocated space from Windows before running the Linux installer.

For the intended 100 GB FL0W3R allocation:
1. Back up important files to another device or cloud storage first.
2. In Windows Disk Management, shrink **C:** by about **102400 MB**. This should create unallocated space; do not create or format a Windows volume in that space.
3. Do not delete, format, or resize the 100 MB EFI partition or 888 MB Recovery partition.
4. Boot the FL0W3R live installer in UEFI mode.
5. In Calamares, choose **Manual partitioning** (wording may vary). Do not choose “Erase disk” or any automatic option that says it will replace the existing OS.
6. Select only the new unallocated area / a new Linux partition created from that area. A typical setup is one ext4 root (`/`) partition in the new 100 GB space.
7. Reuse the existing EFI System Partition as `/boot/efi` **without formatting it**. If the installer cannot clearly show that formatting is disabled, stop and get help before proceeding.
8. Review the final operation summary carefully. It must not format the Windows NTFS partition, the EFI partition, or the Recovery partition. If it proposes any of those changes, cancel.
9. Install the bootloader in UEFI mode. After installation, firmware boot menu should offer the Linux boot entry and Windows Boot Manager. The GRUB menu may also offer Windows; exact behavior depends on firmware and installer detection.

## Safety notes
- Partition resizing and bootloader installation can cause data loss or make Windows temporarily unbootable. A backup is essential.
- Do not rely on “736 GB free” alone: Windows Disk Management may be unable to shrink by the full requested amount because of immovable files.
- Your `manage-bde -status C:` output showed C: fully decrypted at the time you checked it.
- Keep Windows Fast Startup disabled before sharing files between systems; do not mount the Windows partition read-write if Windows was hibernated.
- Secure Boot compatibility and third-party firmware drivers vary by PC. Do not disable Secure Boot or change firmware settings unless the exact hardware requires it and you understand the consequences.

## No USB drive available
This build process still produces an ISO. It does not safely add a new boot option to the Windows boot manager by itself. Booting an ISO stored on the same internal SSD requires a separate boot method and is hardware/firmware-sensitive. Do not add GRUB/EFI entries or change BCD settings until the ISO has been tested in VirtualBox and you have a recovery plan. A second computer or external boot media is the safer recovery option if the bootloader needs repair.

# FL0W3R OS: Windows 11 dual-boot workflow

**Read first:** this is a source builder, not a prebuilt ISO or a tested production installer. Build and test in VirtualBox before touching your real SSD. Back up important files before any partition or bootloader changes. Have an adult/experienced PC helper present for the physical install.

## A. Build the ISO using a Debian 13 VM on your Windows PC

1. Install Oracle VirtualBox on Windows: https://www.virtualbox.org/wiki/Downloads
2. Download the official Debian 13 amd64 installer ISO: https://www.debian.org/download
3. In VirtualBox choose **New** and create a VM named `Debian Builder`:
   - Type: Linux; Version: Debian (64-bit)
   - RAM: 6 GB if your PC has it available (4 GB minimum)
   - CPUs: 2
   - Virtual disk: dynamically allocated, 40 GB
   - Enable EFI only if needed; the build VM itself can use default firmware.
4. Start the VM and install Debian. Choose a desktop environment and make sure networking is enabled.
5. In the Debian VM, open a terminal and install the build tools:
   ```bash
   sudo apt update
   sudo apt install live-build debootstrap xorriso
   ```
6. Copy this extracted `FL0W3R-OS-Builder` folder into the Debian VM. Easiest: configure a VirtualBox shared folder pointing to the extracted folder on Windows, then add your Debian user to the `vboxsf` group and log out/in. Or download/copy the ZIP inside Debian and extract it there.
7. In Debian terminal, `cd` into the `FL0W3R-OS-Builder` folder and run:
   ```bash
   chmod +x build-iso.sh config/hooks/live/0100-flower-setup.hook.chroot
   ./build-iso.sh
   ```
8. The build downloads many packages and can take a while. It needs internet and roughly 30–40 GB free space. If it fails, save the final error text; don't guess at fixes.
9. On success, the ISO should be named `live-image-amd64.hybrid.iso` in the builder folder. Copy it back to Windows.

## B. Test the ISO in a separate VirtualBox VM

1. In VirtualBox on Windows click **New**. Name it `FL0W3R ISO Test`, type Linux, version Debian (64-bit).
2. Give it 4 GB RAM, 2 CPUs, and a **new blank 30 GB virtual disk**. This is a virtual disk file, not your real Windows SSD.
3. In Settings > System > Motherboard, enable EFI.
4. In Settings > Storage, attach `live-image-amd64.hybrid.iso` to the virtual optical drive.
5. Start the VM. Choose the live boot option. FL0W3R should launch.
6. Test browser, keyboard, mouse, network, audio, and the installer shortcut **Ctrl+Alt+I**.
7. If you test the installer, install only to this test VM's blank virtual disk. Never select a physical disk or any shared/host disk. If Calamares opens but shows errors or lacks a usable manual partition screen, stop; the installer configuration needs work before real installation.

VirtualBox's official guide explains creating VMs and attaching an OS ISO: https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/create-vm.html

## C. Prepare space on the real Windows 11 SSD — only after successful VM testing

Your screenshot showed:
- 100 MB EFI System Partition
- C: NTFS, 930.53 GB
- 888 MB Windows Recovery partition

Do not modify the EFI or Recovery partitions.

1. Back up important documents/photos/projects to a separate drive or cloud location.
2. In Windows, open Disk Management.
3. Right-click **C:** > **Shrink Volume**.
4. Enter `102400` MB to request about 100 GiB of unallocated space. Windows may offer less because of files it cannot move.
5. Click Shrink only if the amount is what you intend. Leave the resulting space as **Unallocated**. Do not create a new NTFS volume or format it.
6. If Windows offers much less space, cancel and stop; don't use third-party partition tools to force it.

This changes the real disk. Do not do it until the ISO has been tested and you have a verified backup.

## D. Install alongside Windows — requires bootable installation media

You previously said you do not have a USB drive. An ISO stored on the same internal SSD does not automatically provide a safe way to boot the installer. Do not change Windows BCD, EFI entries, or install a second bootloader just to try to chain-load the ISO.

For the physical installation, arrange a bootable medium first (borrowed USB flash drive/external drive, or a DVD if the PC has an optical drive). Write the ISO to it using a trusted image writer. Then:
1. Use the PC's one-time UEFI boot menu to boot that medium in UEFI mode.
2. Start the live system and open Calamares.
3. Choose manual partitioning only. Do not choose Erase disk or an automatic option that removes Windows.
4. Create/use a Linux ext4 root partition only in the 100 GB unallocated space.
5. Reuse the existing 100 MB EFI System Partition as `/boot/efi` **without formatting it**. If the installer cannot clearly show formatting is disabled, cancel.
6. Review the installer summary. It must not format C:, the EFI System Partition, or the Recovery partition. If it proposes any of those changes, cancel.
7. Install only after the summary is understood and a backup exists.

The Calamares Debian settings package is available in Debian 13, and its package description says it provides Debian artwork and scripts supporting EFI installations. This alone does not prove this custom live image's installer setup has been tested.

## E. Startup selection

After a successful UEFI installation, the firmware may show a `debian`/`FL0W3R` boot entry alongside `Windows Boot Manager`. The GRUB menu may also detect Windows. Exact names and menu behavior depend on firmware and installer configuration.

Do not delete or overwrite `Windows Boot Manager`. If the boot menu does not show Windows, stop and repair the boot configuration with a recovery plan rather than formatting or reinstalling.

## Critical limitations

- This custom ISO has not been built or tested yet.
- The Calamares configuration may need additional distribution-specific configuration or debugging.
- The current package is not a guaranteed working installer.
- Your machine's Secure Boot and hardware compatibility are not yet verified.
- Because you have no USB drive, stop after VM testing until you have a safe boot medium. The physical install steps are not currently actionable without one.

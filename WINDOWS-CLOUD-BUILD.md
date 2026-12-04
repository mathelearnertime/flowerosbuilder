# Build FL0W3R OS from Windows using GitHub Actions

This workflow builds the existing Debian 13 live-image source in a temporary GitHub-hosted Ubuntu runner. You do not need Debian, VirtualBox, WSL, or a Linux VM installed on your Windows PC.

## Important limitations

- This produces a **live boot ISO**, not a verified safe dual-boot installer.
- The source includes Calamares packages and a shortcut, but the installer configuration and real-hardware installation have not been validated.
- Do not install it on your physical SSD or change Windows partitions based only on a successful ISO build.
- Keep a separate backup of important Windows files. Windows Recovery Environment is not a file backup.

## Build steps

1. Create/sign in to a GitHub account at https://github.com/.
2. Create a new **private** repository named `flower-os-builder` (public also works if you prefer).
3. Open the repository's **Add file → Upload files** page.
4. Extract this ZIP on Windows. Open the `FL0W3R-OS-Builder` folder and upload its **contents** (including the hidden `.github` folder) into the repository root. If File Explorer hides `.github`, turn on View → Show → Hidden items, or create the workflow file in GitHub using the path `.github/workflows/build-iso.yml` and paste its contents from this package.
5. Commit the uploaded files to the `main` branch.
6. Open the repository's **Actions** tab. If GitHub asks to enable Actions, enable them.
7. Select **Build FL0W3R OS ISO** and click **Run workflow**. A push to `main` also starts a build automatically.
8. Wait for the run to finish. Open the completed run and download the artifact named `FL0W3R-OS-amd64-ISO`.

The downloaded artifact is a ZIP containing `live-image-amd64.hybrid.iso`.

## If the build fails

Open the failed Actions run, expand the red step, and copy the first error plus the final 30-50 lines of the log. Do not attempt an installation. A build failure must be corrected first.

## What the workflow does

- Runs on GitHub's hosted `ubuntu-24.04` runner.
- Installs `live-build`, `debootstrap`, and `xorriso`.
- Runs the project's `build-iso.sh` as root.
- Checks that `live-image-amd64.hybrid.iso` exists and is non-empty.
- Uploads the ISO as a short-lived workflow artifact.

No GitHub token, password, or other secret is required by this workflow.

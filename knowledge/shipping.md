# Shipping

Victor publishes each version by hand on GitHub, after a look at its files and their attestations. The site then points its buttons at the new files.

## Multifus never updates itself

Ankama sees an updater as a way to push a compromised version to every player. At launch, Multifus reads which version is the latest, and a newer one opens the download page of the site.

Copies up to 0.3.0 still carry the updater of Tauri. Each release keeps signing the file they read, so those players are carried over. The key lives on Victor's Mac, in `~/.tauri/`, with an empty password.

## What each system makes the player see

- **macOS**: signed with a Developer ID and notarized. The certificate expires on 17 September 2031, and its private key is on Victor's Mac, in `~/.apple-developer-id/`.
- **Windows**: the installer is not signed. SmartScreen warns on the first downloads of each version, since an unsigned file carries no reputation into the next one, and Smart App Control blocks it where it is on: the site tells those players to turn it off. A signature from Azure asks for a registered company in France, and SignPath would show its own name as the publisher. The question comes back if the Windows installs drop.
- **Microsoft Defender**: when it flags a version, and only then, the published `.exe` goes to [Microsoft for review](https://www.microsoft.com/wdsi/filesubmission), as a software developer.

## Trying a build on a Mac

macOS ties the Accessibility permission to the signature, and a local build gets a new one each time: the permission dies while the Settings still show it as granted. The build script clears it, so macOS asks again. In development the permission belongs to the terminal that started Multifus, so to see Multifus answer for itself, open a bundled build from the Finder.

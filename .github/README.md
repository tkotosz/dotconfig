# dotconfig

Desktop and shell configuration for a KDE Plasma (Wayland) machine. Every file is stored at its
path relative to the home folder: `.config/rofi/launcher` here belongs at `~/.config/rofi/launcher`.

The home folder itself is the working tree: the repository is a bare clone in `~/.dotfiles`, used
through the `dotconfig` alias in `.bash_aliases`:

```
git clone --bare git@github.com:tkotosz/dotconfig.git ~/.dotfiles
alias dotconfig='/usr/bin/git --git-dir=$HOME/.dotfiles/ --work-tree=$HOME'
dotconfig config status.showUntrackedFiles no
dotconfig checkout
dotconfig add ~/.config/rofi/launcher.conf && dotconfig commit -m "..." && dotconfig push
```

On a new machine, `dotconfig checkout` refuses to overwrite files that already exist (for
example a default `.bash_aliases`). Back them up or delete them, then run it again until it
succeeds.

This README lives in `.github/` so it does not sit in the home folder itself.

Based on [this bare-repo dotfiles guide](https://gist.github.com/xocechka/3c31387cd40a9ebe9d9d3efdfce782a8),
which was extracted from Ackama's article
[The best way to store your dotfiles: A bare Git repository, explained](https://www.ackama.com/what-we-think/the-best-way-to-store-your-dotfiles-a-bare-git-repository-explained/).

## What is here

| Path | What it is |
|---|---|
| `.bashrc_custom`, `.bash_aliases`, `.vimrc` | Shell and vim settings (`.bashrc_custom` adds `~/.bin` to `PATH`) |
| `.bin/` | Small commands: `dphp` (any PHP version in Docker), `toggle-panel` (remove/restore the Plasma panel), `messenger` (messenger.com as an app window), and `wifi`, `volume`, `brightness`, `bluetooth-devices`, `phone`, `updates` (open KDE's tray widgets or Pamac as windows) |
| `.config/rofi/` | The app launcher: `launcher` (script), `launcher.conf` (the list of entries), `menus/` (submenus), `icons/`, `config.rasi` (settings and keys), `graphite-dark.rasi` (theme) |
| `.config/dunst/dunstrc` | Notifications (dunst), styled like the launcher |
| `.local/share/color-schemes/GraphiteDark.colors` | KDE color scheme: Graphite Dark, the colors used across the desktop |
| `.config/ghostty/config` | Ghostty terminal: Windows-style copy and paste (copy on select, Ctrl+C copies a selection or interrupts, Ctrl+V pastes) and Graphite Dark colors |
| `.config/Code/User/settings.json`, `.config/Code/User/keybindings.json` | VS Code settings and shortcuts. They select the Graphite Dark / Graphite Light themes, which come from a local extension that is not in this repo |
| `.local/share/vscode-clock/` | A VS Code extension: the time at the right end of the status bar, a month calendar on hover, Google Calendar on click. Install: `npx @vscode/vsce package --allow-missing-repository --skip-license && code --install-extension clock-1.0.0.vsix` in that folder |
| `.local/share/dbus-1/services/org.freedesktop.Notifications.service` | Makes D-Bus start dunst (not Plasma) for notifications |
| `.local/share/applications/` | `launcher.desktop` and `clipboard-history.desktop` (shortcut entries), and the Messenger and Gmail app windows' entries |
| `.local/share/icons/` | Messenger icon |

## Setting up a machine

Check out the files into the home folder (above), then:

1. Packages: `rofi` (2.1 or newer, for closing on a click outside), `dunst`, `cliphist`,
   `wl-clipboard`, `ydotool` (pastes the picked clipboard item), `ghostty`, `ttf-ibm-plex`.
2. Background services:
   ```
   systemctl --user enable --now cliphist.service
   systemctl --user enable --now ydotool.service
   systemctl --user add-wants graphical-session.target dunst.service
   systemctl --user start dunst.service
   ```
3. Shortcuts, in System Settings > Keyboard > Shortcuts:
   - "Launcher" (`launcher.desktop`): Meta+Enter and Ctrl+Shift+Space.
   - Ghostty: Meta+T (and Ctrl+Alt+T). Meta+T is KWin's "Toggle Tiles Editor" by default; clear it.
   - Google Chrome: Meta+C.
   - "Clipboard history" (`clipboard-history.desktop`): Meta+V.
4. Look:
   ```
   plasma-apply-colorscheme GraphiteDark
   plasma-apply-desktoptheme breath
   kwriteconfig6 --file kscreenlockerrc --group Greeter --key WallpaperPlugin org.kde.color
   kwriteconfig6 --file kscreenlockerrc --group Greeter --group Wallpaper --group org.kde.color --group General --key Color '40,44,51'
   kwriteconfig6 --file kscreenlockerrc --group Greeter --group LnF --group General --key showMediaControls false
   kwriteconfig6 --file kwinrc --group TabBox --key HighlightWindows false
   kwriteconfig6 --file kwinrc --group TabBox --key LayoutName thumbnail_grid
   qdbus6 org.kde.KWin /KWin org.kde.KWin.reconfigure
   ```
   The last three lines make Alt+Tab a grid of live window previews that leaves the other
   windows in place.
   Default terminal (Dolphin's "Open Terminal Here" and others):
   `kwriteconfig6 --file kdeglobals --group General --key TerminalApplication ghostty`
   `kwriteconfig6 --file kdeglobals --group General --key TerminalService com.mitchellh.ghostty.desktop`
5. Panel: `toggle-panel hide` removes the bottom panel; `toggle-panel show` brings it back.
6. VS Code "Agent" profile, used by the launcher's Claude entry (`code ~/Sites --profile Agent`):
   open `~/Sites` in VS Code, run Profiles: New Profile, name it `Agent`, set every row under
   Contents to Default except Tasks (None; VS Code needs at least one row of its own), and
   create it. It keeps only its own layout and is linked to `~/Sites`. Do this before using the
   Claude entry: if the profile is missing, `--profile Agent` creates an empty one without
   extensions or settings. The launcher's VS Code entry (`menus/repos`) opens one window per
   repository under `~/Sites/*-project/`, with the Default profile.
   Settings for the Agent window only go in `~/Sites/.vscode/settings.json` (not in this repo):
   `"intelephense.files.exclude": ["**"]` (no PHP indexing across all projects) and
   `"workbench.secondarySideBar.defaultVisibility": "visibleInWorkspace"` (the Claude side bar,
   which code windows keep hidden).

## Notes

- KDE reads a command shortcut's command only when the shortcut is registered. After changing
  `launcher.desktop`, re-assign the shortcut in System Settings.
- Launcher entries are one line each in `.config/rofi/launcher.conf`; the format is described at
  the top of that file. Changes show up the next time the launcher opens.

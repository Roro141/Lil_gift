# Lil Enaya

A tiny tamagotchi-style desktop pet, built as a birthday gift.

She lives in a frameless egg-shaped window that you can drag around your desktop. Feed her matcha, dress her up, play campus mini-games, and watch her happy / surprised face react. Always on top, sits over your other windows like a real pet.

## Install (Windows)

1. Grab the latest installer from the [Releases page](https://github.com/Roro141/Lil_gift/releases/latest) (the `.exe` file under "Assets").
2. Double-click `Lil Enaya Setup.exe`.
3. **Windows will show a SmartScreen warning** ("unrecognized app", "unknown publisher") — this is just because the app isn't code-signed (signing certificates cost ~$200/year, not worth it for a personal gift). Click **"More info"** then **"Run anyway"**. Windows remembers the choice.
4. Pick an install location → finish the wizard → you'll get a Start Menu and Desktop shortcut named "Lil Enaya".

When she launches, only the egg shape is visible — no title bar, no window frame.

## Controls

- **Drag the egg** anywhere outside the screen / d-pad to move her around your desktop.
- **D-pad** at the bottom of the shell:
  - Up → home (bedroom)
  - Right → café
  - Down → campus (mini-games)
  - Left → closet (outfit carousel)
- **Tap the character** → she pulls a surprised face.
- **Buy something at the café** → she reacts (matcha = happy, coffee ice cream = surprised, etc.).
- **Closet** → arrow buttons cycle outfits, "wear" button equips the previewed one. Currently only the blue fit is unlocked; pull a blind box (200 coins) to unlock another at random.
- **Campus** → pick "Lane Catcher" (3-lane falling-items game) or "Flappy Enaya" (side-scroller). Earned coins persist.
- **Shake the window** rapidly side-to-side → she sways in response.

## System tray

Since the window has no close button, the tray icon (bottom-right of your taskbar) is how you control the app:

- **Left-click** → show / hide the pet.
- **Right-click** for the menu:
  - Show / Hide pet
  - Always on top (toggle)
  - Reset position (re-centers her on your primary display)
  - Quit Lil Enaya

## Save data

Your coins, equipped outfit, unlocked outfits, and current scene persist across launches in `%APPDATA%\Lil Enaya\`. Uninstalling the app does not delete this folder; remove it manually if you want a fresh start.

## Built with

Vanilla HTML / CSS / JavaScript (no frameworks, no CDN), wrapped with [Electron](https://www.electronjs.org/) and packaged with [electron-builder](https://www.electron.build/).

Open `index.html` in any browser to use the same app without installing anything — you'll see the dark backdrop instead of a transparent window, and the shake / tray features won't apply.

## Develop locally

```bash
npm install
npm start              # launches the app in dev mode (frameless pet)
npm run dist:win       # builds the Windows installer in dist/
npm run dist:mac       # builds the macOS .dmg in dist/ (requires macOS host)
```

## Gift

Made for Enaya, with love. Happy birthday.

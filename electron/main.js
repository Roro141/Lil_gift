/* eslint-disable no-console */
const { app, BrowserWindow, Tray, Menu, screen } = require('electron');
const path = require('path');
const fs = require('fs');

/* =========================================================
   Tunables
   ========================================================= */
/* shake detection */
const SHAKE_WINDOW_MS = 700;  /* look at this much recent movement history */
const MIN_REVERSALS   = 4;    /* number of left/right flips required */
const MIN_DELTA_PX    = 10;   /* ignore tiny window jitter below this */

/* window dimensions — keep in sync with --shell-w / --shell-h in index.html */
const WIN_W = 420;
const WIN_H = 520;

/* persistence */
const POSITION_FILE = path.join(app.getPath('userData'), 'window-position.json');

/* =========================================================
   State
   ========================================================= */
let win = null;
let tray = null;
let alwaysOnTop = true;
let isQuitting = false;

/* shake detection bookkeeping (main process) */
const moveHistory = [];
let lastMovePos = null;

/* =========================================================
   Window position persistence
   ========================================================= */
function loadPosition() {
  try {
    return JSON.parse(fs.readFileSync(POSITION_FILE, 'utf8'));
  } catch (e) {
    return null;
  }
}

function savePosition() {
  if (!win) return;
  try {
    const [x, y] = win.getPosition();
    fs.writeFileSync(POSITION_FILE, JSON.stringify({ x, y }));
  } catch (e) {
    /* swallow — position persistence is best-effort */
  }
}

/* =========================================================
   BrowserWindow lifecycle
   ========================================================= */
function createWindow() {
  const saved = loadPosition();

  win = new BrowserWindow({
    width: WIN_W,
    height: WIN_H,
    x: saved ? saved.x : undefined,
    y: saved ? saved.y : undefined,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    movable: true,
    alwaysOnTop: alwaysOnTop,
    skipTaskbar: false,
    title: 'Lil Enaya',
    icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  win.loadFile(path.join(__dirname, '..', 'index.html'));
  win.on('move', onWindowMove);
  win.on('close', (e) => {
    /* clicking the (nonexistent) close X is impossible since frame:false,
       but if the window is closed programmatically (e.g. tray "Quit"),
       persist position first. */
    savePosition();
    if (!isQuitting) {
      /* keep tray alive — hide instead of destroying */
      e.preventDefault();
      win.hide();
    }
  });
}

/* =========================================================
   Shake detection
   detect rapid horizontal direction reversals -> notify renderer
   ========================================================= */
function onWindowMove() {
  if (!win) return;
  const [x, y] = win.getPosition();
  if (lastMovePos === null) {
    lastMovePos = [x, y];
    return;
  }
  const dx = x - lastMovePos[0];
  lastMovePos = [x, y];
  if (Math.abs(dx) < MIN_DELTA_PX) return;

  const now = Date.now();
  moveHistory.push({ t: now, dir: Math.sign(dx) });
  while (moveHistory.length && now - moveHistory[0].t > SHAKE_WINDOW_MS) {
    moveHistory.shift();
  }
  let reversals = 0;
  for (let i = 1; i < moveHistory.length; i++) {
    if (moveHistory[i].dir !== moveHistory[i - 1].dir) reversals++;
  }
  if (reversals >= MIN_REVERSALS) {
    win.webContents.send('pet:shake');
    moveHistory.length = 0;
  }
}

/* =========================================================
   Tray
   the only escape hatch — frame:false means no close button
   ========================================================= */
function createTray() {
  const iconPath = path.join(__dirname, 'icon.png');
  try {
    tray = new Tray(iconPath);
  } catch (e) {
    /* if the icon failed to load (e.g. missing), fall back to an empty tray */
    console.warn('Failed to create tray icon, falling back to empty:', e.message);
    return;
  }
  tray.setToolTip('Lil Enaya');
  refreshTrayMenu();
  tray.on('click', () => {
    if (!win) return;
    if (win.isVisible() && win.isFocused()) win.hide();
    else { win.show(); win.focus(); }
  });
}

function refreshTrayMenu() {
  if (!tray) return;
  const menu = Menu.buildFromTemplate([
    {
      label: 'Show / Hide pet',
      click: () => {
        if (!win) return;
        if (win.isVisible()) win.hide();
        else { win.show(); win.focus(); }
      }
    },
    {
      label: 'Always on top',
      type: 'checkbox',
      checked: alwaysOnTop,
      click: (item) => {
        alwaysOnTop = item.checked;
        if (win) win.setAlwaysOnTop(alwaysOnTop);
      }
    },
    {
      label: 'Reset position',
      click: () => {
        if (!win) return;
        const display = screen.getPrimaryDisplay();
        const wb = win.getBounds();
        const x = Math.floor((display.workArea.width - wb.width) / 2) + display.workArea.x;
        const y = Math.floor((display.workArea.height - wb.height) / 2) + display.workArea.y;
        win.setPosition(x, y);
        if (!win.isVisible()) win.show();
        win.focus();
      }
    },
    { type: 'separator' },
    {
      label: 'Quit Lil Enaya',
      click: () => {
        isQuitting = true;
        savePosition();
        app.quit();
      }
    }
  ]);
  tray.setContextMenu(menu);
}

/* =========================================================
   App lifecycle
   ========================================================= */
/* Single-instance: focus the existing window if user double-launches */
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      if (!win.isVisible()) win.show();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow();
    createTray();
  });

  app.on('activate', () => {
    /* macOS: re-create window when dock icon is clicked and no windows are open */
    if (!win || win.isDestroyed()) createWindow();
    else { win.show(); win.focus(); }
  });

  app.on('before-quit', () => { isQuitting = true; });

  /* keep app alive when the (hidden) window "closes" — tray drives quit */
  app.on('window-all-closed', () => {
    /* deliberately do nothing: tray keeps the app alive */
  });
}

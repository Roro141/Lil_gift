const { contextBridge, ipcRenderer } = require('electron');

/* Tag the document so renderer CSS can detect Electron and switch to a
   transparent body (so only the egg shape is visible against the desktop). */
function tagDocument() {
  if (document && document.documentElement) {
    document.documentElement.classList.add('is-electron');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', tagDocument);
} else {
  tagDocument();
}

/* Tiny renderer-facing API. Keep this surface minimal — anything we add
   here is reachable from the page's JavaScript. */
contextBridge.exposeInMainWorld('petAPI', {
  /* Subscribe to "user shook the window" events from the main process. */
  onShake: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('pet:shake', () => cb());
  }
});

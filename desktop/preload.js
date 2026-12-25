// Secure empty preload script (all persistence uses IndexedDB locally)
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('desktopRuntime', {
  isElectron: true,
  offlineOnly: true,
});

'use strict'
const { contextBridge, ipcRenderer } = require('electron')

// The only surface the web app can reach. No Node, no fs, no arbitrary IPC.
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  setTheme: (pref) => ipcRenderer.send('theme:set', pref),
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.send('window:toggle-maximize'),
  close: () => ipcRenderer.send('window:close'),
  onMaximizeChange: (cb) => {
    const handler = (_e, v) => cb(Boolean(v))
    ipcRenderer.on('window:maximized', handler)
    return () => ipcRenderer.removeListener('window:maximized', handler)
  },
  getVersion: () => ipcRenderer.invoke('app:version'),
})

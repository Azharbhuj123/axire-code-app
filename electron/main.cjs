'use strict'
const { app, BrowserWindow, Menu, protocol, net, shell, ipcMain, nativeTheme, session } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

/*
 * Axirecode desktop shell.
 *  - Dev:  `npm run electron:dev` loads the Vite dev server (ELECTRON_START_URL).
 *  - Prod: the built `dist/` is served from a private `app://` origin with SPA fallback, so BrowserRouter works
 *          and `/api/*` calls are forwarded to the backend (AXIRECODE_API_URL, default http://localhost:4000/api/v1, the API prefix).
 */
const isDev = !app.isPackaged && !!process.env.ELECTRON_START_URL
const DIST = path.join(__dirname, '..', 'dist')
const API_URL = (process.env.AXIRECODE_API_URL || 'http://localhost:4000/api/v1').replace(/\/$/, '')
const isMac = process.platform === 'darwin'
const BG = { light: '#f1f4ea', dark: '#0b0e08' }

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
])

let win = null
app.setName('Axirecode')

function registerAppProtocol() {
  protocol.handle('app', async (request) => {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      // Same-origin API: forward to the backend so no CORS configuration is needed.
      return net.fetch(API_URL + url.pathname.replace(/^\/api/, '') + url.search, {
        method: request.method,
        headers: request.headers,
        body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
        duplex: 'half',
      })
    }
    let rel = decodeURIComponent(url.pathname)
    let file = path.normalize(path.join(DIST, rel))
    if (!file.startsWith(DIST)) return new Response('Forbidden', { status: 403 })
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      // Real asset requests (have an extension) 404; app routes fall back to index.html.
      if (path.extname(rel)) return new Response('Not found', { status: 404 })
      file = path.join(DIST, 'index.html')
    }
    return net.fetch(pathToFileURL(file).toString())
  })
}

function createWindow() {
  const dark = nativeTheme.shouldUseDarkColors
  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    show: false,
    title: 'Axirecode',
    backgroundColor: dark ? BG.dark : BG.light,
    frame: isMac,
    titleBarStyle: isMac ? 'hiddenInset' : undefined,
    trafficLightPosition: isMac ? { x: 20, y: 20 } : undefined,
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
    },
  })
  win.once('ready-to-show', () => win.show())
  win.on('maximize', () => win.webContents.send('window:maximized', true))
  win.on('unmaximize', () => win.webContents.send('window:maximized', false))
  win.on('closed', () => { win = null })

  // External links open in the default browser, never inside the app window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:|^mailto:|^tel:/.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (e, url) => {
    const internal = url.startsWith('app://') || (process.env.ELECTRON_START_URL && url.startsWith(process.env.ELECTRON_START_URL))
    if (!internal) { e.preventDefault(); if (/^https?:|^mailto:|^tel:/.test(url)) shell.openExternal(url) }
  })

  win.loadURL(isDev ? process.env.ELECTRON_START_URL : 'app://axirecode/')
}

function buildMenu() {
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { role: 'fileMenu' },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'forceReload' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }, ...(!app.isPackaged ? [{ role: 'toggleDevTools' }] : [])] },
    { role: 'windowMenu' },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

// One window only: opening the app again focuses the existing one.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } })

  app.whenReady().then(() => {
    registerAppProtocol()
    // Dev runs show the default Electron dock icon unless set explicitly; packaged builds use the bundle icon.
    if (isMac && app.dock) app.dock.setIcon(path.join(__dirname, '..', 'build', 'icon.png'))
    // The AI receptionist "Test a call" needs the microphone; allow it only for the app's own origin.
    session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => cb(permission === 'media' || permission === 'notifications'))
    ipcMain.on('theme:set', (_e, pref) => {
      nativeTheme.themeSource = pref === 'light' || pref === 'dark' ? pref : 'system'
      if (win) win.setBackgroundColor(nativeTheme.shouldUseDarkColors ? BG.dark : BG.light)
    })
    ipcMain.on('window:minimize', () => win?.minimize())
    ipcMain.on('window:toggle-maximize', () => (win?.isMaximized() ? win.unmaximize() : win?.maximize()))
    ipcMain.on('window:close', () => win?.close())
    ipcMain.handle('app:version', () => app.getVersion())
    buildMenu()
    createWindow()
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })
  })
  app.on('window-all-closed', () => { if (!isMac) app.quit() })
}

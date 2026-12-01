import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { watchSystemTheme } from './lib/theme'

watchSystemTheme()

// Desktop app (Electron): flag the platform so CSS can make room for the title bar / traffic lights.
if (window.electronAPI) {
  const root = document.documentElement
  root.classList.add('electron', `platform-${window.electronAPI.platform}`)
  if (window.electronAPI.platform !== 'darwin') root.classList.add('has-titlebar')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA: register the service worker in production browsers only (not in dev, not inside the Electron app).
if ('serviceWorker' in navigator && import.meta.env.PROD && !window.electronAPI && location.protocol === 'https:') {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}) })
}

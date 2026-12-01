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

// A deploy or rebuild replaces the hashed page chunks. If an open app asks for one that no longer exists,
// reload once to pick up the new build instead of showing "Something went wrong".
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  try {
    if (sessionStorage.getItem('axirecode-chunk-reload')) return
    sessionStorage.setItem('axirecode-chunk-reload', '1')
  } catch { /* storage unavailable: reload anyway, once per page load */ }
  window.location.reload()
})
window.addEventListener('load', () => window.setTimeout(() => { try { sessionStorage.removeItem('axirecode-chunk-reload') } catch { /* ignore */ } }, 10000))

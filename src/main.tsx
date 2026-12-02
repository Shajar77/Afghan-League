import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import './index.css'
import App from './App.tsx'

// Auto-recover from stale deployment chunks when new builds are deployed
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  const hasReloaded = sessionStorage.getItem('vite_preload_reloaded')
  if (!hasReloaded) {
    sessionStorage.setItem('vite_preload_reloaded', 'true')
    window.location.reload()
  }
})

// Clear reload marker once page successfully boots
sessionStorage.removeItem('vite_preload_reloaded')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)


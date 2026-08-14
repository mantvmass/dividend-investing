import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app'
import { registerServiceWorker } from '@/shared/lib/register-sw'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// After the render call, so nothing about the first paint waits on it.
registerServiceWorker()

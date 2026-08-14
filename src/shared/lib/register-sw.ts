/*
 * Registers the offline worker in `public/sw.js`. A browser only offers to
 * install a site once it has a manifest and a worker with a fetch handler, so
 * this is what turns the header's install button on.
 *
 * Development is left alone on purpose: a cached shell during `vite dev` hides
 * the changes you just made.
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD) return
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return

  // A first install claims the page too, and reloading on that would bounce
  // every new visitor for nothing. Only a handover on an already controlled
  // page means the bundle underneath actually changed.
  const wasControlled = navigator.serviceWorker.controller !== null
  let reloading = false

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!wasControlled || reloading) return
    reloading = true
    window.location.reload()
  })

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
      .then((registration) => {
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing
          if (!installing) return
          installing.addEventListener('statechange', () => {
            // `controller` set means this is an update, not a first install,
            // so waiting for every tab to close would strand the new version.
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              installing.postMessage('skip-waiting')
            }
          })
        })
      })
      .catch(() => {
        // No offline support then. The app still works: it just cannot be
        // installed, and that is not worth an error in the user's face.
      })
  })
}

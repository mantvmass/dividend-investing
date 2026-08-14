/*
 * Offline shell for the calculators. Everything here runs in the browser
 * already, so once the shell is cached the whole app works with no network at
 * all: that is what makes it worth installing to a home screen.
 *
 * Paths are all relative to this file, so the same worker serves a project
 * site at /<repo>/ and a custom domain at /.
 */

// Bump this when the precache list below changes; old caches are dropped on
// activate. Hashed build assets do not need it: their names already change.
const VERSION = 'v1'
const SHELL_CACHE = `ledger-shell-${VERSION}`
const RUNTIME_CACHE = `ledger-runtime-${VERSION}`

const SCOPE = new URL('./', self.location).href
const INDEX_URL = new URL('./index.html', self.location).href

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './ledger.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      // One missing file must not fail the whole install, so each entry is
      // fetched on its own and failures are ignored.
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

// The page asks for this after an update is found, so the new worker takes
// over without the user having to close every tab.
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting()
})

/** Put a copy in the cache, ignoring partial and opaque responses. */
async function put(cacheName, request, response) {
  if (!response || response.status !== 200 || response.type !== 'basic') return response
  const cache = await caches.open(cacheName)
  await cache.put(request, response.clone())
  return response
}

/** Fresh when online, last known good when not. Used for the app shell. */
async function networkFirst(request, cacheName, fallbackUrl) {
  try {
    const response = await fetch(request)
    return await put(cacheName, request, response)
  } catch (error) {
    const cached = await caches.match(request)
    if (cached) return cached
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl)
      if (fallback) return fallback
    }
    throw error
  }
}

/** Instant from cache, refreshed in the background. Used for build assets. */
async function staleWhileRevalidate(request, cacheName) {
  const cached = await caches.match(request)
  const network = fetch(request)
    .then((response) => put(cacheName, request, response))
    .catch(() => undefined)
  return cached || (await network) || fetch(request)
}

self.addEventListener('fetch', (event) => {
  const { request } = event

  if (request.method !== 'GET') return

  const url = new URL(request.url)
  // Only this app's own files. Anything else goes straight to the network.
  if (url.origin !== self.location.origin || !url.href.startsWith(SCOPE)) return

  // A deep link such as /dividend is not a real file. Serving the cached
  // shell for it is what keeps the router working offline.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, SHELL_CACHE, INDEX_URL))
    return
  }

  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE))
})

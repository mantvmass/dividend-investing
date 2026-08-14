import { useCallback, useEffect, useState } from 'react'

/**
 * Chromium fires this instead of showing its own install bar once the site
 * qualifies. It is not in the DOM lib types, hence the local shape.
 */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

const STANDALONE_QUERY = '(display-mode: standalone)'

/** True when the page is already running as an installed app. */
function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  // Safari on iOS never matched the media query; it has its own flag instead.
  const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone
  if (iosStandalone) return true
  return window.matchMedia?.(STANDALONE_QUERY).matches ?? false
}

/** iPhone and iPad, where installing is a manual step in the share sheet. */
export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  // iPadOS reports itself as a Mac, so touch points are what give it away.
  return /iphone|ipod|ipad/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
}

export function useInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(isStandalone)

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      // Hold on to it so the offer comes from our own button, at a moment the
      // reader chose, rather than from a bar over the page.
      event.preventDefault()
      setDeferred(event as BeforeInstallPromptEvent)
    }

    const onInstalled = () => {
      setInstalled(true)
      setDeferred(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onInstalled)

    const media = window.matchMedia?.(STANDALONE_QUERY)
    const onDisplayModeChange = (event: MediaQueryListEvent) => setInstalled(event.matches)
    media?.addEventListener?.('change', onDisplayModeChange)

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      media?.removeEventListener?.('change', onDisplayModeChange)
    }
  }, [])

  /** Opens the browser's own install dialog. False when it was declined. */
  const install = useCallback(async () => {
    if (!deferred) return false
    await deferred.prompt()
    const { outcome } = await deferred.userChoice
    // The event is single use whatever the answer; the browser fires a fresh
    // one if the site still qualifies later.
    setDeferred(null)
    return outcome === 'accepted'
  }, [deferred])

  return { canPrompt: deferred !== null, installed, install }
}

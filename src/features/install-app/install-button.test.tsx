/**
 * The install button is the only route to a home screen icon, so what matters
 * is that it never dead ends: Chromium gets its own dialog, everything else
 * gets steps it can follow by hand.
 */
import { afterEach, describe, expect, mock, test } from 'bun:test'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { InstallButton } from './ui/install-button'
import { dictionaries } from '@/shared/i18n'

const d = dictionaries.th.common.install

afterEach(cleanup)

/** The event Chromium fires when the site qualifies for installation. */
function fireBeforeInstallPrompt(prompt = mock(() => Promise.resolve())) {
  const event = Object.assign(new Event('beforeinstallprompt'), {
    prompt,
    userChoice: Promise.resolve({ outcome: 'accepted' as const, platform: 'web' }),
  })
  act(() => {
    window.dispatchEvent(event)
  })
  return prompt
}

describe('the install button', () => {
  test('shows the manual steps when the browser offers no prompt', async () => {
    render(<InstallButton />)

    fireEvent.click(screen.getByRole('button', { name: d.action }))

    expect(await screen.findByText(d.title)).toBeDefined()
    expect(screen.getByText(d.ios.title)).toBeDefined()
    expect(screen.getByText(d.android.title)).toBeDefined()
    expect(screen.getByText(d.desktop.title)).toBeDefined()
  })

  test('uses the browser dialog when there is one, instead of the steps', async () => {
    render(<InstallButton />)
    const prompt = fireBeforeInstallPrompt()

    fireEvent.click(screen.getByRole('button', { name: d.action }))

    await waitFor(() => expect(prompt).toHaveBeenCalled())
    expect(screen.queryByText(d.ios.title)).toBeNull()
  })

  test('disappears once the app has been installed', async () => {
    render(<InstallButton />)
    expect(screen.getByRole('button', { name: d.action })).toBeDefined()

    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })

    await waitFor(() => expect(screen.queryByRole('button', { name: d.action })).toBeNull())
  })
})

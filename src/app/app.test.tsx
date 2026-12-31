/**
 * The shell: routing, lazy pages, navigation, language and theme.
 * These exercise the parts no page test touches.
 */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { routes } from './routes'
import { REPO_URL } from '@/shared/config/site'
import { TOOL_GROUPS } from '@/shared/config/tools'
import { dictionaries, i18n } from '@/shared/i18n'
import { THEME_STORAGE_KEY } from '@/features/theme-toggle'
import { TooltipProvider } from '@/shared/ui/tooltip'

const th = dictionaries.th
const en = dictionaries.en

afterEach(async () => {
  cleanup()
  await i18n.changeLanguage('th')
  document.documentElement.classList.remove('dark')
})

beforeEach(() => localStorage.clear())

function renderApp(entry = '/', basename?: string) {
  const router = createMemoryRouter(routes, { initialEntries: [entry], basename })
  return render(
    <TooltipProvider>
      <RouterProvider router={router} />
    </TooltipProvider>,
  )
}

/** Radix menus open on pointer down, which a plain click does not send. */
function openMenu(name: string) {
  fireEvent.keyDown(screen.getByRole('button', { name }), { key: 'Enter' })
}

describe('routing', () => {
  test('the index route is home', async () => {
    renderApp('/')
    expect(await screen.findByText(th.home.toolsHeading)).toBeDefined()
  })

  test.each([
    ['/dividend', th.dividend.subtitle],
    ['/dca', th.dca.subtitle],
    ['/valuation', th.valuation.subtitle],
    ['/fire', th.fire.subtitle],
    ['/portfolio', th.portfolio.subtitle],
    ['/average', th.average.subtitle],
    ['/funds', th.funds.subtitle],
    ['/rebalance', th.rebalance.subtitle],
    ['/tax', th.tax.subtitle],
    ['/trade', th.trade.subtitle],
    ['/withdraw', th.withdraw.subtitle],
  ])('%s loads its lazy page', async (path, marker) => {
    renderApp(path)
    expect(await screen.findByText(marker)).toBeDefined()
  })

  test('an unknown path shows not found, not a blank page', async () => {
    renderApp('/does-not-exist')
    expect(await screen.findByText(th.notFound.title)).toBeDefined()
  })

  test('the header menus navigate between calculators', async () => {
    renderApp('/')
    openMenu(th.common.menu.groups.stocks)
    fireEvent.click(await screen.findByRole('menuitem', { name: th.common.nav.valuation }))
    expect(await screen.findByText(th.valuation.subtitle)).toBeDefined()

    openMenu(th.common.menu.groups.plan)
    fireEvent.click(await screen.findByRole('menuitem', { name: th.common.nav.fire }))
    expect(await screen.findByText(th.fire.subtitle)).toBeDefined()
  })

  test('the phone sheet lists every tool and closes on a choice', async () => {
    renderApp('/')
    fireEvent.click(screen.getByRole('button', { name: th.common.menu.short.all }))
    const sheet = await screen.findByRole('dialog')
    for (const key of TOOL_GROUPS.flatMap((group) => group.tools)) {
      expect(within(sheet).getByRole('link', { name: th.common.nav[key] })).toBeDefined()
    }
    fireEvent.click(within(sheet).getByRole('link', { name: th.common.nav.tax }))
    expect(await screen.findByText(th.tax.subtitle)).toBeDefined()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  test('the brand goes home', async () => {
    renderApp('/fire')
    await screen.findByText(th.fire.subtitle)
    fireEvent.click(screen.getByRole('link', { name: th.common.brand }))
    expect(await screen.findByText(th.home.toolsHeading)).toBeDefined()
  })

  test('the current page is marked in the navigation', async () => {
    renderApp('/dca')
    await screen.findByText(th.dca.subtitle)
    const link = screen.getByRole('link', { name: th.common.menu.short.dca })
    expect(link.getAttribute('aria-current')).toBe('page')
  })

  /*
   * GitHub Pages serves a project site from /<repo>/, so the whole app runs
   * under a prefix. The router is given `import.meta.env.BASE_URL` in
   * production; these check the routes still resolve underneath one.
   */
  describe('under a GitHub Pages project path', () => {
    const BASE = '/dividend-investing'

    test('a deep link resolves', async () => {
      renderApp(`${BASE}/dividend`, BASE)
      expect(await screen.findByText(th.dividend.subtitle)).toBeDefined()
    })

    test('the index resolves', async () => {
      renderApp(`${BASE}/`, BASE)
      expect(await screen.findByText(th.home.toolsHeading)).toBeDefined()
    })

    test('navigation keeps the prefix', async () => {
      renderApp(`${BASE}/`, BASE)
      const link = screen.getByRole('link', { name: th.common.menu.short.portfolio })
      expect(link.getAttribute('href')).toBe(`${BASE}/portfolio`)
      fireEvent.click(link)
      expect(await screen.findByText(th.portfolio.subtitle)).toBeDefined()
    })

    test('an unknown path under the prefix still shows not found', async () => {
      renderApp(`${BASE}/nope`, BASE)
      expect(await screen.findByText(th.notFound.title)).toBeDefined()
    })
  })

  test('the source repository is linked from the header and the footer', async () => {
    renderApp('/')
    await screen.findByText(th.home.toolsHeading)

    const links = screen.getAllByRole('link', { name: th.common.repo.title })
    expect(links.length).toBe(2)
    for (const link of links) expect(link.getAttribute('href')).toBe(REPO_URL)
  })

  test('the footer disclaimer is on every page', async () => {
    renderApp('/valuation')
    await screen.findByText(th.valuation.subtitle)
    expect(screen.getByText(th.common.disclaimer)).toBeDefined()
  })
})

describe('language', () => {
  test('Thai is the default when nothing has been chosen', async () => {
    renderApp('/')
    expect(await screen.findByText(th.home.toolsHeading)).toBeDefined()
  })

  test('switching to English retranslates the page it is on', async () => {
    renderApp('/dividend')
    await screen.findByText(th.dividend.subtitle)

    fireEvent.click(screen.getByRole('radio', { name: 'EN' }))

    await waitFor(() => expect(screen.getByText(en.dividend.subtitle)).toBeDefined())
    expect(screen.queryByText(th.dividend.subtitle)).toBeNull()
    expect(screen.getByText(en.dividend.summary.endingBalance)).toBeDefined()
  })

  test('the choice survives switching back', async () => {
    renderApp('/')
    fireEvent.click(screen.getByRole('radio', { name: 'EN' }))
    await waitFor(() => expect(screen.getByText(en.home.toolsHeading)).toBeDefined())
    fireEvent.click(screen.getByRole('radio', { name: 'TH' }))
    await waitFor(() => expect(screen.getByText(th.home.toolsHeading)).toBeDefined())
  })

  test('the document language attribute follows the choice', async () => {
    renderApp('/')
    await screen.findByText(th.home.toolsHeading)
    expect(document.documentElement.lang).toBe('th')

    fireEvent.click(screen.getByRole('radio', { name: 'EN' }))
    await waitFor(() => expect(document.documentElement.lang).toBe('en'))
  })
})

describe('theme', () => {
  test('dark is what a first time visitor gets', async () => {
    renderApp('/')
    await screen.findByText(th.home.toolsHeading)

    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(true))
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
  })

  test('toggling adds and removes the dark class and remembers the choice', async () => {
    renderApp('/')
    await screen.findByText(th.home.toolsHeading)

    const toggle = screen.getByRole('button', { name: new RegExp(th.common.theme.label) })
    fireEvent.click(toggle)

    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(false))
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')

    fireEvent.click(screen.getByRole('button', { name: new RegExp(th.common.theme.label) }))
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(true))
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  test('a saved light choice survives a reload', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    renderApp('/')
    await screen.findByText(th.home.toolsHeading)

    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(false))
  })
})

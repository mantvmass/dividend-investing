import { useEffect } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { SiteFooter } from '@/widgets/site-footer'
import { MobileNav, SiteHeader } from '@/widgets/site-header'
import { useLanguage } from '@/shared/i18n'

export function RootLayout() {
  const { language } = useLanguage()

  // Thai needs `lang` set for the right line breaking and font fallback.
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <div className="flex min-h-svh flex-col pb-14 lg:pb-0">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 sm:pb-16">
        <Outlet />
      </main>
      <SiteFooter />
      <MobileNav />
      <ScrollRestoration />
    </div>
  )
}

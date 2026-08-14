import { useDict } from '@/shared/i18n'

export function SiteFooter() {
  const d = useDict()

  return (
    <footer className="border-border mt-20 border-t">
      <div className="text-muted-foreground mx-auto w-full max-w-6xl space-y-2 px-4 py-8 text-xs leading-relaxed">
        <p className="text-foreground text-sm font-medium">{d.common.brand}</p>
        <p className="max-w-3xl">{d.common.disclaimer}</p>
        <p>{d.common.footerNote}</p>
      </div>
    </footer>
  )
}

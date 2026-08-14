import { LuGithub } from 'react-icons/lu'
import { REPO_URL } from '@/shared/config/site'
import { useDict } from '@/shared/i18n'

export function SiteFooter() {
  const d = useDict()

  return (
    <footer className="border-border mt-16 border-t sm:mt-20">
      <div className="text-muted-foreground mx-auto w-full max-w-6xl space-y-2 px-4 py-8 text-xs leading-relaxed">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-foreground text-sm font-medium">{d.common.brand}</p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
          >
            <LuGithub className="size-3.5" aria-hidden />
            {d.common.repo.title}
          </a>
        </div>
        <p className="max-w-3xl">{d.common.disclaimer}</p>
        <p>{d.common.footerNote}</p>
      </div>
    </footer>
  )
}

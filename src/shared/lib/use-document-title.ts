import { useEffect } from 'react'
import { useDict } from '@/shared/i18n'

/** Keeps the tab title in step with the page and the chosen language. */
export function useDocumentTitle(title: string) {
  const d = useDict()

  useEffect(() => {
    document.title = `${title} · ${d.common.brand}`
  }, [title, d.common.brand])
}

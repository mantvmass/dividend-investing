import { useEffect, useRef, useState } from 'react'
import { LuCheck, LuLink } from 'react-icons/lu'
import { useDict } from '@/shared/i18n'
import { TextButton } from './text-button'

/** Copies the current URL, which carries the whole set of assumptions. */
export function CopyLinkButton() {
  const d = useDict()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <TextButton
      icon={
        copied ? (
          <LuCheck className="text-positive size-3.5" aria-hidden />
        ) : (
          <LuLink className="size-3.5" aria-hidden />
        )
      }
      onClick={() => {
        void navigator.clipboard?.writeText(window.location.href).then(() => {
          setCopied(true)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setCopied(false), 2000)
        })
      }}
    >
      {copied ? d.common.actions.linkCopied : d.common.actions.copyLink}
    </TextButton>
  )
}

import { useRef, useState } from 'react'
import { LuDownload, LuUpload } from 'react-icons/lu'
import { parseHoldings, type Holding } from '@/entities/holding'
import { useDict } from '@/shared/i18n'
import { TextButton } from '@/shared/ui/text-button'

type PortfolioBackupProps = {
  holdings: Holding[]
  onImport: (holdings: Holding[]) => void
}

/** Holdings live in one browser, so this is how they reach another device. */
export function PortfolioBackup({ holdings, onImport }: PortfolioBackupProps) {
  const d = useDict()
  const input = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<'done' | 'error' | null>(null)

  const save = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, holdings }, null, 2)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'dividend-ledger-portfolio.json'
    link.click()
    // Revoked a moment later: some browsers start reading after the click.
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  const load = async (file: File) => {
    let next: Holding[] = []
    try {
      const raw: unknown = JSON.parse(await file.text())
      next = parseHoldings((raw as { holdings?: unknown } | null)?.holdings)
    } catch {
      // Not JSON: reported below along with a file that has no holdings.
    }
    if (next.length === 0) {
      setStatus('error')
      return
    }
    if (
      holdings.length > 0 &&
      !window.confirm(`${d.portfolio.backup.confirm}: ${next.length}`)
    ) {
      return
    }
    onImport(next)
    setStatus('done')
  }

  return (
    <>
      {status ? (
        <span
          role="status"
          className={status === 'error' ? 'text-negative text-xs' : 'text-positive text-xs'}
        >
          {d.portfolio.backup[status]}
        </span>
      ) : null}
      {holdings.length > 0 ? (
        <TextButton icon={<LuDownload className="size-3.5" aria-hidden />} onClick={save}>
          {d.common.actions.exportData}
        </TextButton>
      ) : null}
      <TextButton
        icon={<LuUpload className="size-3.5" aria-hidden />}
        onClick={() => input.current?.click()}
      >
        {d.common.actions.importData}
      </TextButton>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        hidden
        data-testid="import-file"
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Cleared so picking the same file twice still fires.
          event.target.value = ''
          if (file) void load(file)
        }}
      />
    </>
  )
}

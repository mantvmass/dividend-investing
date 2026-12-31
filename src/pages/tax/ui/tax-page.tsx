import { useState } from 'react'
import { ThaiPanel } from './thai-panel'
import { UsPanel } from './us-panel'
import { useDict } from '@/shared/i18n'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { PageHeader } from '@/shared/ui/page-header'
import { Segmented } from '@/shared/ui/segmented'

type Country = 'thai' | 'us'

export function TaxPage() {
  const t = useDict().tax
  useDocumentTitle(t.title)
  const [country, setCountry] = useState<Country>('thai')
  // Shared, so switching country does not ask for the same income twice.
  const [netIncome, setNetIncome] = useState(400_000)

  const tabs = (
    <Segmented
      size="sm"
      value={country}
      onChange={setCountry}
      options={[
        { value: 'thai', label: t.tabs.thai },
        { value: 'us', label: t.tabs.us },
      ]}
    />
  )
  const shared = { tabs, netIncome, onNetIncome: setNetIncome }

  return (
    <>
      <PageHeader title={t.title} description={t.subtitle} />
      {country === 'thai' ? <ThaiPanel {...shared} /> : <UsPanel {...shared} />}
    </>
  )
}

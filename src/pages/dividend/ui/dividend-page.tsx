import { useMemo } from 'react'
import { LuRotateCcw } from 'react-icons/lu'
import { ProjectionForm, useProjectionState } from '@/features/dividend-projection'
import { ProjectionReport } from '@/widgets/projection-report'
import { useDict } from '@/shared/i18n'
import { projectDividends } from '@/shared/lib/finance'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { CopyLinkButton } from '@/shared/ui/copy-link-button'
import { PageHeader } from '@/shared/ui/page-header'
import { TextButton } from '@/shared/ui/text-button'

export function DividendPage() {
  const d = useDict()
  const format = useFormat()
  const { form, update, reset } = useProjectionState()
  useDocumentTitle(d.dividend.title)

  const result = useMemo(
    () =>
      projectDividends({
        principal: form.principal,
        annualYieldPct: form.yieldPct,
        taxable: form.taxable,
        taxRatePct: form.taxRatePct,
        growthPct: form.growthPct,
        frequency: form.frequency,
        annualContribution: form.contribution,
        drip: form.drip,
        years: form.years,
      }),
    [form],
  )

  return (
    <>
      <PageHeader
        title={d.dividend.title}
        description={d.dividend.subtitle}
        actions={
          <>
            <CopyLinkButton />
            <TextButton icon={<LuRotateCcw className="size-3.5" aria-hidden />} onClick={reset}>
              {d.common.actions.reset}
            </TextButton>
          </>
        }
      />

      <CalculatorShell
        formTitle={d.common.sections.assumptions}
        summary={{
          label: d.dividend.summary.endingBalance,
          value: format.money(result.summary.endingBalance),
        }}
        form={<ProjectionForm form={form} onChange={update} />}
      >
        <ProjectionReport result={result} />
      </CalculatorShell>
    </>
  )
}

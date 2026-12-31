import { LuExternalLink } from 'react-icons/lu'
import { TAX_SOURCES_CHECKED, type TaxSource } from '../model/sources'
import { useDict } from '@/shared/i18n'
import { TAX_BRACKETS } from '@/shared/lib/finance'
import { cn } from '@/shared/lib/utils'
import { useFormat } from '@/shared/lib/use-format'
import { DataTable, TableHead, Td, Th, Tr } from '@/shared/ui/data-table'
import { Marked } from '@/shared/ui/marked'
import { Section } from '@/shared/ui/section'

export type TaxStep = {
  label: string
  /** The rule in words. */
  detail: string
  /** The same rule with this reader's numbers in it. */
  sum?: string
  value: string
  /** A result, rather than a figure on the way to one. */
  highlight?: boolean
}

/** The working, one step per line, so the answer can be checked by hand. */
export function TaxSteps({ steps }: { steps: TaxStep[] }) {
  const t = useDict().tax
  return (
    <Section title={t.stepsTitle} className="py-0">
      <ol className="divide-border border-border divide-y rounded-lg border">
        {steps.map((step, index) => (
          <li key={step.label} className={cn(
              'flex items-start gap-3 px-4 py-3 text-sm first:rounded-t-lg last:rounded-b-lg',
              step.highlight && 'bg-highlight-soft',
            )}>
            <span className="text-muted-foreground w-4 shrink-0 tabular-nums">{index + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{step.label}</span>
              <span className="text-muted-foreground block text-xs leading-relaxed">
                {step.detail}
              </span>
              {step.sum ? (
                <span className="mt-1 block text-xs break-words tabular-nums">{step.sum}</span>
              ) : null}
            </span>
            <span
              className={cn(
                'shrink-0 text-right font-medium tabular-nums',
                step.highlight && 'text-highlight font-semibold',
              )}
            >
              {step.value}
            </span>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function TaxNotes({ notes }: { notes: string[] }) {
  const d = useDict()
  return (
    <Section title={d.common.sections.notes} className="py-0">
      <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm leading-relaxed">
        {notes.map((note) => (
          <li key={note}>
            <Marked text={note} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** `income` picks out the bracket that the last baht falls in. */
export function BracketTable({ income }: { income: number }) {
  const t = useDict().tax
  const format = useFormat()
  return (
    <Section title={t.results.brackets} className="py-0">
      <DataTable dense>
        <TableHead>
          <Th>{t.results.income}</Th>
          <Th numeric>{t.results.rate}</Th>
        </TableHead>
        <tbody>
          {TAX_BRACKETS.map((bracket, index) => {
            const from = index === 0 ? 0 : TAX_BRACKETS[index - 1].upTo
            const current = income <= bracket.upTo && (income > from || index === 0)
            return (
              <Tr key={bracket.ratePct} highlight={current}>
                <Td className="tabular-nums">
                  {Number.isFinite(bracket.upTo)
                    ? `${format.number(index === 0 ? 0 : from + 1)} - ${format.number(bracket.upTo)}`
                    : `${t.results.over} ${format.number(from)}`}
                  {current ? <span className="ml-2 text-xs">({t.results.yourBracket})</span> : null}
                </Td>
                <Td numeric>{bracket.ratePct}%</Td>
              </Tr>
            )
          })}
        </tbody>
      </DataTable>
    </Section>
  )
}

export function TaxSources({ sources }: { sources: TaxSource[] }) {
  const t = useDict().tax
  const { locale } = useFormat()
  // Dates are plain days, so they are read and shown in UTC to never shift.
  const day = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' })
  const show = (date: string) => day.format(new Date(`${date}T00:00:00Z`))

  return (
    <Section
      title={t.sources.title}
      description={`${t.sources.checked} ${show(TAX_SOURCES_CHECKED)}`}
      className="py-0"
    >
      <ul className="divide-border border-border divide-y rounded-lg border">
        {sources.map((source) => {
          const text = t.sources.items[source.key]
          return (
            <li key={source.key} className="px-4 py-3 text-sm">
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-baseline gap-1.5 font-medium underline underline-offset-4"
              >
                {text.name}
                <LuExternalLink className="size-3 shrink-0" aria-hidden />
              </a>
              <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{text.covers}</p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {t.sources[source.dateKind]} {show(source.date)}
              </p>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

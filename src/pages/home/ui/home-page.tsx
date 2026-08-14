import { Link } from 'react-router'
import { LuArrowRight } from 'react-icons/lu'
import { ROUTES } from '@/shared/config/routes'
import { useDict } from '@/shared/i18n'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { PageHeader } from '@/shared/ui/page-header'
import { Section } from '@/shared/ui/section'

const TOOL_KEYS = ['dividend', 'dca', 'valuation', 'fire', 'portfolio'] as const

export function HomePage() {
  const d = useDict()
  useDocumentTitle(d.common.tagline)

  const concepts = [
    d.home.concepts.yieldOnCost,
    d.home.concepts.drip,
    d.home.concepts.payoutRatio,
    d.home.concepts.tax,
  ]

  return (
    <>
      <PageHeader title={d.common.tagline} description={d.home.lede} />

      <Section title={d.home.toolsHeading}>
        <div className="grid gap-3 sm:grid-cols-2">
          {TOOL_KEYS.map((key) => {
            const tool = d.home.tools[key]
            return (
              <Link
                key={key}
                to={ROUTES[key]}
                className="group border-border bg-card hover:border-foreground/20 flex flex-col rounded-lg border p-5 transition-colors"
              >
                <span className="flex items-center justify-between gap-3 text-sm font-medium">
                  {tool.title}
                  <LuArrowRight
                    className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
                <span className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  {tool.blurb}
                </span>
              </Link>
            )
          })}
        </div>
      </Section>

      <Section title={d.home.howHeading}>
        <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
          {concepts.map((concept) => (
            <div key={concept.term}>
              <dt className="text-sm font-medium">{concept.term}</dt>
              <dd className="text-muted-foreground mt-1 text-sm leading-relaxed">
                {concept.body}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  )
}

import { Link } from 'react-router'
import { LuArrowRight } from 'react-icons/lu'
import { ROUTES } from '@/shared/config/routes'
import { TOOL_GROUPS, TOOL_ICONS } from '@/shared/config/tools'
import { useDict } from '@/shared/i18n'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { PageHeader } from '@/shared/ui/page-header'
import { Section } from '@/shared/ui/section'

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
        <div className="flex flex-col gap-8">
          {TOOL_GROUPS.map((group) => (
            <section key={group.key}>
              <h3 className="text-muted-foreground mb-3 text-sm font-medium">
                {d.common.menu.groups[group.key]}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.tools.map((key) => {
                  const tool = d.home.tools[key]
                  const Icon = TOOL_ICONS[key]
                  return (
                    <Link
                      key={key}
                      to={ROUTES[key]}
                      className="group border-border bg-card hover:border-foreground/20 focus-visible:ring-ring flex gap-3 rounded-lg border p-4 transition-colors outline-none focus-visible:ring-2"
                    >
                      <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-md">
                        <Icon className="size-4.5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2 text-sm font-medium">
                          {tool.title}
                          <LuArrowRight
                            className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                            aria-hidden
                          />
                        </span>
                        <span className="text-muted-foreground mt-1 block text-sm leading-relaxed">
                          {tool.blurb}
                        </span>
                      </span>
                    </Link>
                  )
                })}
              </div>
            </section>
          ))}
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

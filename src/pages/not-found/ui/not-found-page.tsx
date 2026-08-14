import { Link, isRouteErrorResponse, useRouteError } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { useDict } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'

export function NotFoundPage() {
  const d = useDict()
  const error = useRouteError()
  const status = isRouteErrorResponse(error) ? error.status : 404

  return (
    <div className="flex flex-col items-start gap-4 py-28">
      <p className="text-muted-foreground text-sm">{status}</p>
      <h1 className="text-2xl font-semibold tracking-tight">{d.notFound.title}</h1>
      <p className="text-muted-foreground max-w-md text-sm">{d.notFound.body}</p>
      <Button asChild variant="outline" className="mt-2">
        <Link to={ROUTES.home}>{d.notFound.back}</Link>
      </Button>
    </div>
  )
}

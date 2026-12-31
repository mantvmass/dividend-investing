import { Marked } from './marked'

/** The caveat that belongs next to a result. */
export function Note({ children }: { children: string }) {
  return (
    <p className="text-muted-foreground text-sm leading-relaxed">
      <Marked text={children} />
    </p>
  )
}

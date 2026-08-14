# The Dividend Ledger

A set of dividend investing calculators.

## Scripts

```sh
bun run dev      # vite dev server
bun run build    # tsc -b && vite build
bun test         # bun's runner, with a DOM from happy-dom
bun run lint     # oxlint
bun run preview  # serve dist/
```

## Tests

`bun test`, in four layers:

| File | Covers |
| ---- | ------ |
| `shared/lib/finance/finance.test.ts` | every formula against an independently derived closed form, plus the division-by-zero cases |
| `shared/lib/finance/consistency.test.ts` | the calculators agreeing with each other and with their own charts, and monotonic properties (more tax is never more money, paying more often never hurts under DRIP) |
| `shared/i18n/i18n.test.ts` | both dictionaries have identical keys, no empty strings, no Thai left untranslated in English |
| `features/.../projection-form.test.tsx`, `shared/ui/number-field.test.tsx`, `entities/holding/holding.test.ts`, `pages/pages.test.tsx`, `pages/no-nan.test.tsx` | component behaviour, URL round trips, corrupt storage, every page rendering, and an adversarial sweep that asserts no page ever prints NaN |
| `app/app.test.tsx` | routing, lazy chunks, navigation, language and theme, and that every route still resolves under a GitHub Pages project path |

`testing/happy-dom.ts` registers the DOM and reports a fixed element size,
because happy-dom has no layout engine and Recharts refuses to draw into a
zero-sized box. It says nothing about real layout, which only a browser can
tell you. Recharts tooltips never go active there either, so the tooltip label
is covered by unit tests on `chartCategory` instead.

## Deployment

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every
push to `main` or `master`, and can be run by hand. `ci.yml` runs the same
lint, test and build on pull requests and other branches.

Before the first run, set **Settings, Pages, Source** to **GitHub Actions**.

Two things make a single page app work on Pages, and both are automatic:

- **The base path.** A project site is served from `/<repo>/`, not the root.
  `actions/configure-pages` reports where the site actually lives, the workflow
  passes it to the build as `BASE_PATH`, Vite writes it into every asset URL,
  and the router reads it back from `import.meta.env.BASE_URL`. Rename the
  repository or add a custom domain and nothing here needs editing. A local
  `bun run build` stays at the root.
- **Deep links.** Pages has no server side routing, so `/dividend` is a real
  404. The `spa-404-fallback` plugin in `vite.config.ts` copies `index.html` to
  `404.html`, which Pages serves for anything it cannot find, and the app then
  routes from the URL. The page renders correctly but the response still
  carries a 404 status, which is inherent to this approach and only matters to
  crawlers.

For a custom domain, add a `CNAME` file to `public/`.
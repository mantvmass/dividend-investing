# The Dividend Ledger

Calculators and planning tools for stock and fund investors, in Thai and
English, for desktop and phone. Everything runs in the browser.

| Group | Tools |
| --- | --- |
| Dividends | Long-run projection, income goal and DCA, tax on Thai and US stocks |
| Stocks | Yield and target price, average cost, profit and position size |
| Funds and planning | Fund fees and yearly return, compounding and FIRE, how long savings last |
| Portfolio | Holdings with a dividend calendar and backup file, rebalancing |

`src/shared/config/tools.ts` lists the tools and their groups; the home page,
the desktop menus and the phone menu are all built from it. The sums live in
`src/shared/lib/finance`, apart from the pages.

Charts are Apache ECharts, drawn as SVG through `src/shared/ui/echart.tsx`,
which registers only the parts in use. Type is Noto Sans and Noto Sans Thai.

The income tax brackets and the withholding rates behind the tax tool are
constants in `finance/tax.ts`. The documents they come from, with their dates,
are listed in `src/pages/tax/model/sources.ts` and shown on the page. When the
law changes, read the sources again and move `TAX_SOURCES_CHECKED`.

## Scripts

```sh
bun run dev      # vite dev server
bun run build    # tsc -b && vite build
bun test         # bun's runner, with a DOM from happy-dom
bun run lint     # oxlint
bun run preview  # serve dist/
```

## Installing it as an app

The site is a progressive web app, so a browser can put it on a home screen or
a desktop and open it full screen, with no store involved.

- `public/manifest.webmanifest` names it and points at the icons. Every URL in
  it is relative, so the same file works at the domain root and under a
  `/<repo>/` project path.
- `public/sw.js` caches the shell. Navigations are network first and fall back
  to the cached `index.html`, which is what keeps deep links working offline;
  hashed build assets are stale while revalidate. `shared/lib/register-sw.ts`
  registers it in production builds only, so `vite dev` never serves you a
  stale bundle.
- The install button in the header uses `beforeinstallprompt` where Chromium
  offers it. Everywhere else, including iOS, it opens the manual steps for that
  platform, because there is no API to open Safari's share sheet.
- Icons in `public/icons/` are raster copies of `public/ledger.svg`, in the
  sizes Android, iOS and desktop ask for, plus a maskable one whose artwork
  sits inside the safe circle.

Dark is the default palette. Only an explicit choice of light overrides it, and
the inline script in `index.html` applies whichever it is before first paint.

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
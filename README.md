# damson-web

Documentation & marketing site for [**Damson**](https://github.com/hulryung/damson) —
*the terminal built only for macOS.*

Built with [Nextra 4](https://nextra.site) (Next.js App Router) and deployed on
Cloudflare Pages at [damson.app](https://damson.app).

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build

```bash
npm run build    # next build + Pagefind search index (postbuild)
npm run start    # serve out/ locally the way Cloudflare Pages does
```

The `postbuild` step runs Pagefind to generate the full-text search index into
`out/_pagefind`. It runs automatically as part of `npm run build`.

## Content

All documentation lives in [`content/`](./content) as MDX. Sidebar order and
titles are controlled by the `_meta.js` files. To add a page, drop a new `.mdx`
file in `content/` (or `content/features/`) and add an entry to the relevant
`_meta.js`.

Brand assets (`og.png`, `logo.png`, `icon.png`) live in [`public/`](./public)
and are copied from the main Damson repository.

## Deploy

The build writes plain files to `out/`, served by Cloudflare Pages at
[damson.app](https://damson.app). In the Pages project, connect this repository
and set:

- **Production branch:** `main`
- **Build command:** `npm run build`
- **Build output directory:** `out`

Redirects from old addresses are in [`public/_redirects`](./public/_redirects),
response headers in [`public/_headers`](./public/_headers).

Every push to `main` ships to production; pull requests get preview URLs.

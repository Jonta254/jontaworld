# jontAWorld

A design and engineering portfolio for Josiah. The site presents shipped digital products, detailed case studies, interface studies, and writing about the overlap between electrical work, software architecture, and visual design.

**Live site:** [jontaworld.com](https://jontaworld.com)
**Contact:** [jontaworld@gmail.com](mailto:jontaworld@gmail.com)

## What the site demonstrates

- Complete product work rather than isolated UI mockups
- Long-form case studies grounded in real constraints and verifiable outcomes
- A reusable design system with light and dark themes
- Responsive editorial art direction for technical writing
- Server-rendered pages with small, focused client-side islands
- Keyboard, reduced-motion, contrast, print, and screen-reader considerations
- Search metadata, structured data, sitemap, social cards, and a web manifest
- Continuous integration for types, linting, production builds, links, and Lighthouse budgets

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Positioning, selected work, principles, and services |
| `/portfolio` | Deployed projects and previews, with their current limits |
| `/portfolio/[slug]` | Project evidence and case studies |
| `/lab` | Interface and product concept studies |
| `/about` | Background and working philosophy |
| `/blog` | Technical and design essays |
| `/now` | Current focus and availability |
| `/contact` | Direct contact details and enquiry form |

## Technology

- Next.js 16 App Router
- React 19 and TypeScript
- CSS Modules and a token-based design system
- `next/image` and `next/font`
- FormSubmit for contact delivery
- Vercel Analytics
- GitHub Actions and Lighthouse CI

The homepage and most content pages are React Server Components. Client JavaScript is reserved for interactions that require it, such as navigation state, theme control, copy-to-clipboard, and the contact form.

## Local development

Requirements:

- Node.js 20 or newer
- npm

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If Turbopack exits while starting its PostCSS child process on Windows (the error
includes `node process exited before we could connect to it`), use the supported
webpack commands:

```bash
npm run dev:webpack
# Or build and serve a production preview:
npm run build:webpack
npm run start
```

Stop any production preview server before rebuilding. These commands work around the local
compiler failure; the default development and cloud build commands still use
Turbopack.

## Contact delivery

The contact form sends through the FormSubmit AJAX endpoint. No private runtime credential is required. It accepts only explicit provider confirmation, prevents duplicate pending submissions, and retains entered text on failure or a 20-second timeout. Provider acceptance does not verify inbox delivery. FormSubmit processes the enquiry details; direct email alternatives remain available.

Validation limits in this repository are browser-side. Provider-side validation, spam filtering, recipient activation, and inbox delivery require provider access or an agreed delivery test; no production test messages are sent by the audit scripts.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run test:contact
npm run check:links
npm run build
npm run test:build
```

`test:build` inspects the completed Next.js production output without any external network requests. It checks sitemap coverage, per-route canonical URLs, titles, descriptions, headings, internal links, image alt attributes, RSS discovery, manifest icons, the contact form's native submission method and the generated 404. It runs after the build in CI and does not submit enquiries or change live settings.

`check:links` distinguishes confirmed missing destinations (HTTP 404/410) from unverified requests (for example DNS, access restrictions or timeouts). Both fail the release gate, but unverified destinations should be rechecked from a network with internet access rather than treated as dead links.

CI also prints npm advisory details for the full dependency tree and production-only dependencies. High and critical advisories fail the build; lower-severity findings remain visible for review. Review suggested upgrades rather than running `npm audit fix --force` automatically.

For local browser regression checks on Windows with Chrome installed, start the production preview with `npm run start -- --port 3087`, then run `npm run test:browser`. FormSubmit requests are intercepted; these checks never send real enquiries. `BASE_URL=http://localhost:3087` and `AUDIT_OUT=.audit/after` can be set before `npm run audit:responsive` to check the local sitemap at six viewport widths.

`npm run test:rendering` checks homepage heading discovery with Chrome accessibility activated, normal-browser find-in-page and focused links, all project cards, overflow, layout shift and print at six widths. `npm run profile:rendering` runs three alternating cold-page comparisons with homepage section deferral enabled and disabled. Run profiling after other browser checks finish; reports default to ignored `.audit/` directories. See the [rendering audit](docs/audit/2026-10-08/README.md) for evidence and limits.

Pull requests also run mobile Lighthouse CI against the homepage, About, Work, a flagship case study, and Writing. Current enforced minimums are:

- Performance: 95
- Accessibility: 100
- Best practices: 95
- SEO: 100

## Content architecture

Reusable facts and editorial content live in `content/`. Components render that content without duplicating claims across routes. Project links are checked in CI, and sitemap entries are generated from the same content records that generate pages.

Writing artwork lives in `public/writing/`. Production pages reference optimized WebP files through `next/image`; high-resolution source PNGs are intentionally excluded from Git.

## Design principles

1. Evidence before claims.
2. Real products before decorative mockups.
3. Legibility before motion.
4. Accessible behavior is part of the design, not a later audit.
5. Performance is a user-experience constraint.
6. No fabricated metrics, research, testimonials, or outcomes.

## Deployment

The canonical production domain, `jontaworld.com`, is served by the Cloudflare
Worker `josiah-rawsignal`. Git pushes to `master` trigger its production build.
Vercel also builds the repository, but a successful Vercel deployment alone does
not confirm that the main domain has updated.

Cloudflare's dashboard build settings currently use:

- Build command: `npm run build`
- Production deploy command: `npx wrangler deploy`
- Non-production version command: `npx wrangler setup --yes && npx opennextjs-cloudflare build && npx wrangler versions upload`

The setup step generates the Cloudflare configuration and installs the OpenNext
adapter in the build environment. The version command uploads a preview without
switching production traffic. Keep that setup step: running `wrangler versions
upload` alone in this repository fails because there is no checked-in Worker
entry-point configuration.

Verify the `Workers Builds: josiah-rawsignal` check for the exact commit and check
the main domain after deployment. Preview builds are available at
[the audit branch preview](https://codex-site-audit-josiah-rawsignal.brianokindo2022.workers.dev).

## License

The source is publicly visible as portfolio evidence. No reuse license is currently granted. All written content, visual identity, and generated editorial artwork remain reserved unless permission is provided explicitly.


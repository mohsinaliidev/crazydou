# Crazydou SEO, Performance & Accessibility Skill

## Scope split

Crazydou has both public marketing pages and a private authenticated
application. They follow opposite SEO defaults. See
[ux-information-architecture](../ux-information-architecture/SKILL.md) for
the route groups this maps to.

Public marketing (`app/(marketing)/`):
indexable, needs real metadata, sitemap, structured data.

Private app (`app/(app)/`, `app/(admin)/`):
`noindex, nofollow` by default. Application data is never meant to rank.

## Metadata

- Use the App Router `generateMetadata` / static `metadata` export per
  route, not a single global title for every page.
- Every public marketing page needs a distinct, accurate `title` and
  `description` — no boilerplate copy-pasted across pages.
- Set canonical URLs on public pages to avoid duplicate-content issues
  (trailing slash variants, query-param variants).
- Private app routes set `robots: { index: false, follow: false }`
  explicitly rather than relying on auth alone to keep crawlers out.

## Sitemap and robots

- `app/sitemap.ts` covers public marketing routes only — never enumerate
  authenticated app routes.
- `app/robots.ts` disallows `/app`, `/admin`, and any API routes; allows
  public marketing paths.

## Structured data

Add JSON-LD only where it reflects real content (e.g. Organization on the
marketing home page, Article on blog/docs posts). Do not add structured
data to authenticated app pages, and never fabricate data to satisfy a
schema.

## No keyword stuffing, no ranking guarantees

Content and metadata must read naturally. Crazydou's own marketing pages
follow the same honesty standard we'd expect from the SEO Studio product
itself — no manipulative repetition, no promised rankings.

## Core Web Vitals / performance

- Use `next/image` for all raster images (respects Next.js 16 defaults —
  see AGENTS.md for current `next/image` behavior before changing image
  config).
- Use `next/font` (already wired for Geist/Geist Mono) — never load fonts
  via a render-blocking `<link>` tag.
- Lazy-load heavy, rarely-first-viewed interfaces (workflow editor, media
  tools, large data tables) per [frontend-engineering](../frontend-engineering/SKILL.md)
  — they should not block the initial dashboard paint.
- Avoid layout shift: reserve space for async content (skeletons sized to
  match real content, not generic spinners causing reflow).
- Avoid render-blocking client-side data fetching on first paint where
  server rendering is available.

## Accessibility

- All interactive elements reachable and operable by keyboard; visible
  focus states (not `outline: none` without a replacement).
- Semantic headings in document order — one `h1` per page, no skipped
  levels purely for visual sizing.
- Color is never the only signal for state (pairs with the execution
  status rule in [workflow-editor](../workflow-editor/SKILL.md)).
- Meaningful `alt` text on informative images; empty `alt=""` on purely
  decorative ones.
- Respect `prefers-reduced-motion` for all transitions (see
  [ui-design-system](../ui-design-system/SKILL.md) motion timing rules).
- Minimum touch target 44px on interactive controls, matching
  [mobile-responsive](../mobile-responsive/SKILL.md).
- Sheets, dialogs, and the command palette must trap focus while open and
  restore focus on close.

## Verification

Check Lighthouse/Core Web Vitals and basic accessibility (axe or
equivalent) for any new public marketing page or major app surface before
calling it done, alongside the checks in
[testing-qa](../testing-qa/SKILL.md).

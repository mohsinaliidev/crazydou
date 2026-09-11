# Crazydou

**AI Work Operating System**

Automate. Build. Operate. With AI.

Crazydou combines visual workflow automation, AI agents, models, tool
calling, MCP-compatible connectors, SEO operations, digital marketing,
social automation, China-market platforms, developer workflows, and media
generation into one coherent product — not a bundle of separate mini-apps.
It's conceptually informed by n8n, Dify, Gumloop, Make, Zapier Canvas, and
modern AI agent builders, but ships with its own UI/UX and product
identity. See [skills/crazydou-product/SKILL.md](skills/crazydou-product/SKILL.md)
for the full product map.

## Status

Frontend foundation stage. The App Router shell, design-system primitives
(shadcn/Base UI, Tailwind v4), and the project's permanent skill system are
in place. Studio pages, the workflow editor, and the FastAPI backend are
not built yet — this repo is on `feature/frontend-foundation`.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack by default) |
| UI runtime | React 19.2 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4, shadcn (`base-nova` preset) + Base UI primitives |
| Icons | Lucide (interface), Simple Icons / local SVG (brand logos) |
| Fonts | Geist (UI), Geist Mono (code/technical) |
| Canvas | @xyflow/react (workflow editor) |
| Server/remote state | TanStack Query |
| Editor/interactive state | Zustand |
| Validation | Zod |
| Forms | React Hook Form + @hookform/resolvers |
| Drag & drop | dnd-kit |
| Panels | react-resizable-panels |
| Theming | next-themes |
| Notifications | sonner |
| Testing | Playwright |
| Backend (planned) | Python, FastAPI, Pydantic |

## Getting started

```bash
pnpm install
pnpm dev      # http://localhost:3000, Turbopack
pnpm lint     # ESLint flat config
pnpm build    # production build
```

Package manager is pnpm (see `packageManager` in [package.json](package.json)).

## ⚠️ Read before writing code

This project runs **Next.js 16**, which has real breaking changes from
older training data (async-only Request APIs, `middleware` → `proxy`,
Cache Components replacing PPR, new `next/image` defaults, and more). See
[AGENTS.md](AGENTS.md) and read the relevant guide under
`node_modules/next/dist/docs/` before using a framework API you're not
certain about for this version.

## Project skill system

Crazydou uses a permanent set of project skills so coding agents (Codex,
Claude, or anyone else working here) stay consistent with the product
vision without needing the full spec repeated in every prompt. Start at
[skills/README.md](skills/README.md), which indexes which skills to load
for a given task:

| Skill | Covers |
|---|---|
| [crazydou-product](skills/crazydou-product/SKILL.md) | Product identity, studio map, user-vs-admin split |
| [human-designed-ui](skills/human-designed-ui/SKILL.md) | Anti-generic-AI-dashboard rules — mandatory for all UI work |
| [frontend-engineering](skills/frontend-engineering/SKILL.md) | Feature-based architecture, state boundaries, API adapters |
| [ui-design-system](skills/ui-design-system/SKILL.md) | Brand, tokens, typography, spacing, components, motion |
| [ux-information-architecture](skills/ux-information-architecture/SKILL.md) | Navigation model, route structure, studio switcher |
| [mobile-responsive](skills/mobile-responsive/SKILL.md) | Mobile-first patterns, bottom nav, Flow View, bottom sheets |
| [workflow-editor](skills/workflow-editor/SKILL.md) | React Flow canvas, node architecture, inspector, execution |
| [agents-models-tools](skills/agents-models-tools/SKILL.md) | Agent/model/tool architecture, MCP readiness, Crazydou AI |
| [backend-api](skills/backend-api/SKILL.md) | FastAPI layering, resource contracts, Phase 1 scope |
| [connectors-integrations](skills/connectors-integrations/SKILL.md) | Connector manifest, capability-driven UI, MCP mapping |
| [security-secrets](skills/security-secrets/SKILL.md) | Secret boundaries, OAuth architecture, admin auth |
| [seo-performance-accessibility](skills/seo-performance-accessibility/SKILL.md) | Public/private SEO split, Core Web Vitals, a11y |
| [testing-qa](skills/testing-qa/SKILL.md) | Lint/build gates, Playwright coverage, visual QA checklist |

**Rule of thumb:** every task loads `crazydou-product`,
`human-designed-ui`, and `frontend-engineering` at minimum, plus whichever
domain-specific skills apply (UI, workflow, backend, connector) — see
[skills/README.md](skills/README.md) for the exact mapping.

## Repository structure

```
crazydou/
├── AGENTS.md                 Next.js version rules + skill-system pointer (read by all agents)
├── CLAUDE.md                 imports AGENTS.md
├── skills/                   permanent project skills (see table above)
├── docs/references/ui/       reference screenshots (n8n, Dify, Gumloop, Zapier Canvas, etc.)
├── src/
│   ├── app/                  App Router routes
│   ├── components/ui/        shadcn/Base UI primitives
│   └── lib/                  shared utilities
└── public/                   static assets
```

`docs/references/ui/` is where UI reference screenshots should be added
before any design work that needs to study existing tools — see
[human-designed-ui](skills/human-designed-ui/SKILL.md) for how those
references should (and shouldn't) be used.

## User vs Admin

The normal user application (dashboard, projects, workflows, agents,
studios, connections, runs, team, settings) and the admin application
(users, organizations, workspaces, plans, subscriptions, usage, connectors,
models, jobs, audit, feature flags, system health) are, and must remain,
separate experiences — see
[ux-information-architecture](skills/ux-information-architecture/SKILL.md).

## Security

The frontend never owns secrets, OAuth tokens, or credentials — only a
`connectionId`. See [security-secrets](skills/security-secrets/SKILL.md).

# Crazydou Frontend Engineering Skill

## Stack

Next.js 16
React 19
TypeScript
Tailwind CSS 4
shadcn/Base UI
React Flow
TanStack Query
Zustand
Zod
React Hook Form

Always read AGENTS.md and relevant installed Next.js documentation before
using framework APIs.

## Architecture

Organize primarily by feature.

Do not create giant shared folders containing unrelated components.

Feature example:

features/workflows/
    components/
    nodes/
    inspector/
    execution/
    library/
    api/
    store/
    schemas/
    types/

## State boundaries

TanStack Query:

remote/server/mock-server state

Examples:

workflows
agents
runs
connections
projects
models

Zustand:

interactive editor state

Examples:

selected node
canvas state
panels
node positions
temporary workflow editing state

React local state:

component-local behavior

Do not put everything into Zustand.

## API boundary

UI components must not depend directly on mock arrays.

Component
↓
Query/hook
↓
API service
↓
Adapter

Adapters:

MockAdapter
HttpAdapter

Backend migration should not require rewriting components.

## Type safety

Strict TypeScript.

Avoid any.

Avoid ts-ignore.

Use Zod where runtime validation provides value.

## Performance

Avoid:

- unnecessary client components
- giant providers
- excessive useEffect
- unnecessary observers
- global timers
- repeated array processing inside render
- entire canvas rerender when one node changes

Lazy load heavy interfaces such as the workflow editor.

## Components

Prefer composition.

Keep components focused.

If a component becomes difficult to understand, split it.

Do not split tiny components simply for file count.

## Responsive

Mobile behavior must be designed, not inherited accidentally.

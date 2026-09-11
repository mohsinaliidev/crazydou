# Crazydou UX Information Architecture Skill

## Purpose

Define how Crazydou's navigation, route structure, and page hierarchy are
organized so every studio and admin area stays consistent without becoming
identical. Pair with [crazydou-product](../crazydou-product/SKILL.md) for
the full product map and [human-designed-ui](../human-designed-ui/SKILL.md)
for how each screen should look.

## Top-level split

Three separate route trees, never mixed navigation:

```
app/(marketing)/   public, indexable, no app chrome
app/(app)/         authenticated user application
app/(admin)/       authenticated admin application
```

A user in `(app)` never sees admin navigation. An admin operator working in
`(admin)` never sees the studio switcher. Each tree has its own root
layout. See [seo-performance-accessibility](../seo-performance-accessibility/SKILL.md)
for the indexable/noindex split that follows this same boundary.

## User application navigation model

Primary levels, outermost to innermost:

1. **Workspace/org switcher** — top-level, rarely changed.
2. **Studio switcher** — Core, SEO, Marketing, Social, China, Media,
   Developer. This is the main lens the user works through, not a page.
3. **Section nav** (per studio) — e.g. inside SEO Studio: Keywords,
   Rankings, Competitors, Audit, Content, Backlinks, SEO Automations, SEO
   Agents.
4. **Object detail** — a single project, workflow, agent, run, etc.
5. **Secondary/contextual actions** — inspector panels, sheets, drawers;
   never a fifth level of persistent nav.

Do not let section nav grow past what fits a single scan — group related
items under a section rather than adding more top-level entries.

## Studio switcher

The studio switcher changes *what domain objects and section nav are in
scope*, not the whole application shell. Global elements (workspace
switcher, Crazydou AI entry point, notifications, user menu, command
palette) stay put across studios. See [mobile-responsive](../mobile-responsive/SKILL.md)
for how this collapses to a sheet on small screens.

## Admin application navigation model

Flat, task-oriented, not studio-based:

Users, Organizations, Workspaces, Plans, Subscriptions, Usage, Connectors,
Models, Jobs, Audit, Feature Flags, System Health.

Admin is a control surface, not a mirror of the user product — do not
reuse the studio-switcher pattern here.

## Route architecture guidelines

- Use route groups (`(app)`, `(admin)`, `(marketing)`) to isolate layouts
  without affecting URL structure.
- Keep studio and section segments in the URL (`/seo/keywords`,
  `/developer/repositories`) so state is linkable and shareable.
- Detail views take an id segment (`/projects/[projectId]`); avoid query
  params for primary navigation state, reserve them for filters/search.
- The workflow editor is a full-screen route of its own
  (`/projects/[projectId]/workflows/[workflowId]`), not a modal over the
  dashboard — see [workflow-editor](../workflow-editor/SKILL.md).

## Progressive disclosure

Default views show the minimum needed to act. Advanced/rare settings move
to a secondary tab, an "Advanced" section, or an inspector panel — never
inline in the primary view by default. This mirrors the inspector section
rules in [workflow-editor](../workflow-editor/SKILL.md).

## Breadcrumbs and wayfinding

Use breadcrumbs for depth ≥ 3 (workspace → studio → object → sub-view).
Do not use breadcrumbs as the only navigation method — persistent section
nav must always be reachable.

## Command palette

The command palette (⌘K) is a cross-cutting shortcut into this same IA: it
should resolve to the same routes/sections a user could reach by clicking,
not a parallel navigation system.

## Consistency without duplication

Every studio follows the same *structural* pattern (studio header → section
nav → object list/detail → inspector) so the product feels coherent, but
the *content and density* of each section is studio-specific — see
[human-designed-ui](../human-designed-ui/SKILL.md) rule against identical
dashboard compositions.

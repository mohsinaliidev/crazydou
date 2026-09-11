# Crazydou Product Skill

## Identity

Crazydou is an **AI Work Operating System**.

Automate.
Build.
Operate.
With AI.

Crazydou is broader than a single-purpose automation tool. It combines
visual workflow automation, AI agents, models, tool calling, MCP-compatible
connectors, apps/external APIs, SEO operations, digital marketing, social
automation, China-market platforms, developer workflows, media generation,
knowledge/RAG, human approvals, teams/workspaces, community/templates,
human expert services, admin controls, and usage/billing — as one coherent
product, not a bundle of separate mini-apps.

It conceptually learns from n8n, Dify, Gumloop, Make, Zapier Canvas, modern
AI agent builders, and GitHub-style developer tooling, but Crazydou must
keep its own UI/UX and product identity. Never clone another product's
visuals or layout wholesale — see
[human-designed-ui](../human-designed-ui/SKILL.md).

## Product map

```
Crazydou
│
├── Core
│   ├── Dashboard
│   ├── Automations
│   ├── Agents
│   ├── Models
│   ├── Knowledge
│   ├── Tools
│   ├── Projects
│   ├── Apps
│   ├── Connections
│   └── Runs
│
├── SEO Studio
├── Digital Marketing Studio
├── Social Studio
├── China Studio
├── Media Studio
├── Developer Studio
│
├── Team
├── Community
├── Expert Help
├── Settings
└── Admin
```

## Studios share primitives, not screens

`Core` is the shared platform layer every studio is built on: projects,
connections, runs, agents, models, tools, and the workflow engine. A studio
is a specialized lens over these primitives plus its own domain objects
(SEO Studio adds Keywords/Rankings/Competitors/Audit/Content/Backlinks;
Developer Studio adds Repositories/Branches/Pull Requests/Environments;
and so on).

Do not fork Core into per-studio duplicates (e.g. a separate "SEO runs"
table and a separate "marketing runs" table). Model shared concepts once
in Core and let each studio filter/present that data with domain-specific
UX. See [ux-information-architecture](../ux-information-architecture/SKILL.md)
for how studios are switched between and [frontend-engineering](../frontend-engineering/SKILL.md)
for how this is organized in code.

## Hard boundaries

- **SEO != Marketing != Developer != Social != China != Media.** Each
  studio gets specialized UX per [human-designed-ui](../human-designed-ui/SKILL.md)
  — do not reuse an identical dashboard composition across studios just to
  save time.
- **User app != Admin app.** The normal user application (dashboard,
  projects, workflows, agents, studios, connections, runs, team, settings)
  and the admin application (users, organizations, workspaces, plans,
  subscriptions, usage, connectors, models, jobs, audit, feature flags,
  system health) are separate experiences with separate layouts/routes.
  Admin must never be reachable from or blended into normal user
  navigation. See [ux-information-architecture](../ux-information-architecture/SKILL.md).

## Crazydou AI

Crazydou includes an always-available AI assistant that can eventually
create workflows/agents, recommend tools and templates, navigate the
product, and explain errors from natural-language prompts (e.g. "Create an
SEO workflow", "Create a Meta campaign", "Review this repository").

Phase 1 can simulate this with a mock prompt classifier, but the
architecture (input → intent classification → action dispatch → UI
navigation/creation) must already be shaped so the mock can be swapped for
a real model-backed assistant later without rewriting call sites. See
[agents-models-tools](../agents-models-tools/SKILL.md) and
[backend-api](../backend-api/SKILL.md).

## Non-negotiables

- Original UI/UX — inspiration from n8n/Dify/Gumloop/Make/Zapier Canvas is
  fine, visual cloning is not.
- No feature area ships as a generic templated dashboard — every studio's
  UX must reflect its actual job.
- Mobile is first-class, not a shrunk desktop view — see
  [mobile-responsive](../mobile-responsive/SKILL.md).
- Secrets and credentials never live in the frontend — see
  [security-secrets](../security-secrets/SKILL.md).

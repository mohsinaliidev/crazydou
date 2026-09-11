# Crazydou Workflow Editor Skill

## Foundation

Use @xyflow/react.

Do not build a custom canvas engine.

## Desktop layout

Top toolbar

Left:
Node Library — collapsible; default open ≥1440px, default collapsed
1024–1440px. Collapsing it must not remove the ability to add a node: pair
it with a `+`/⌘K quick-add search overlay so adding a node never requires
reopening the full panel (see docs/references/ui/workflow-canvas-analysis.md
§9.2).

Center:
Canvas

Right:
Inspector

Bottom:
Execution panel

## Canvas capabilities

pan
zoom
fit view
minimap
background grid

drag nodes
connect nodes
select nodes
multi-select
delete
duplicate

prepare architecture for:

copy/paste
undo/redo
versioning
connection validation

## Node architecture

Nodes must be schema-driven.

Do NOT create an entirely different component for every integration.

Use NodeDefinition.

Variants:

compact
standard
agent

## Node summary

Display only useful high-level information on canvas.

Example:

Keyword Research

Country: US
Results: 100

Configured

Detailed settings belong in inspector.

## Inspector

Dynamic sections:

General
Inputs
Model
Instructions
Tools
Knowledge
Memory
Output
Advanced

Only display sections supported by the selected node.

## Execution

Statuses:

idle
queued
running
success
warning
error
waiting
waiting_approval

Execution visualization must not rely only on color. An error node shows a
small warning badge overlaid on the node, not a fully recolored node body.

Trace mode reuses the build canvas: execution status is an overlay
(per-node badge + a run-scoped data panel) on the same graph, not a
separate diagram.

## Mobile

Default:

Flow View

Canvas View is optional.

Node Library:
bottom sheet

Inspector:
bottom sheet

Do not squeeze desktop three-panel layout onto phones.

## Editing modes

The graph is the single source of truth. Three modes operate on the same
underlying data, not three separate systems:

- **Graph mode** (default) — the free-form canvas described above.
- **Agent mode** — a vertical, linear, plain-language view for authoring
  or reviewing one agent's instruction chain (step → step → step, each
  referencing tools/other agents as inline chips), including Crazydou-AI-
  generated drafts before they're accepted onto the graph. No ports, no
  branching — this mode is for simple linear chains only.
- **Trace mode** — graph mode plus the execution-status overlay described
  above.

## Branching and decisions

A branch/condition node shows its condition as a label directly on the
connector line leaving it (e.g. "Upmarket" / "Low-touch"), not hidden
inside the node. Pure boolean conditions may use a decision-diamond shape.
A branch's meaning must be readable from the canvas without opening the
node.

## Inline fields on the node card

A node may surface at most 2–3 of its most-used fields directly on the
card (e.g. a provider tag list, a single toggle) when the `compact` or
`standard` variant has room and the field count is small. This is a
capacity-limited extension of "Node summary" above, not a replacement for
the inspector — anything beyond 2–3 fields, or any field on a dense
canvas, stays in the inspector only.

## Agent node dependencies

An `agent`-variant node's Model and Tool connections render as small
dependency nodes hanging off the agent node, connected by a labeled dashed
line (`Model`, `Tools`), rather than being packed into the agent node's
own body. See [agents-models-tools](../agents-models-tools/SKILL.md).

## Step groups

A node may wrap a short, fixed sub-sequence of steps as a collapsible list
inside its own card (header stays "one step" on the graph; expanding it
reveals the inner steps with their own icons) — use this instead of
spawning separate graph nodes for a tightly-coupled fixed sequence.

## Code / developer nodes

A `code` or other Developer Studio node type gets a "Results" tab in the
inspector with a collapsible JSON tree (object counts shown collapsed,
e.g. `context {19}`) rendered in Geist Mono, alongside Config/Logs tabs.
See [seo-performance-accessibility](../seo-performance-accessibility/SKILL.md)
and [ui-design-system](../ui-design-system/SKILL.md) for typography rules.

## Reference grounding

The decisions above are grounded in a screenshot-level analysis of six
reference tools (n8n, Dify, Gumloop, a linear agent-chain editor, Zapier
Canvas, a Pipedream-style dev stepper) — see
`docs/references/ui/workflow-canvas-analysis.md` for the full breakdown,
what to borrow, and what to avoid per platform. Make, Activepieces, and
Zapier's guided step builder are not yet visually verified — do not treat
claims about them as settled until real screenshots are added.

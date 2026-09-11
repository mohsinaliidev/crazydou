# Workflow Canvas Reference Analysis

Source: six screenshots supplied directly in conversation on 2026-09-11
(not yet saved as image files in this repo — see "Missing assets" at the
bottom). Grounds [skills/workflow-editor/SKILL.md](../../../skills/workflow-editor/SKILL.md).

Two platforms in the comparison table the user requested — **Make** and
**Activepieces** — and Zapier's non-canvas *guided step builder* have no
screenshot evidence here. Notes on them below are general product
knowledge only, explicitly flagged, not visual analysis. Everything else
in this document is read directly off the provided images.

---

## 1. n8n — technical automation canvas

**Navigation model:** thin left rail (Home, Templates, Variables, All
executions, Help, account) — this is *app* navigation, not workflow
navigation. It is collapsible via a small edge arrow. There is no
persistent node-library panel docked to the canvas.

**Canvas behavior:** dark theme, dot-grid background, strictly
left-to-right horizontal flow. Bottom-left cluster: fit-view, zoom in,
zoom out, reset — four small square icon buttons. No visible minimap in
this shot.

**Node appearance:** compact rounded rectangles. Icon centered top, bold
label below, a muted one-line subtitle underneath giving the operation
mode (`manual`, `download: file`, `Resize`). Connection dots sit on node
edges. A small red warning-triangle badge overlays a node with a
configuration problem (missing credential) — error state is a badge, not
a border-color change on the whole node.

**AI sub-nodes:** a distinctive pattern — the "Passport Photo Validator"
AI node has two auxiliary nodes (**Google Gemini Chat Model**, **Structured
Output Parser**) hanging *below* it, connected by dashed curved lines
labeled `Model` and `Output Parser` at the anchor point. This is n8n's way
of representing "this node's model/parser dependency" without cramming
model config into the node itself or requiring a separate top-level node
in the main flow line.

**Node library / add-node UX:** triggered by `+`, it does **not** dock
permanently — it slides in from the **right** as an overlay: back arrow,
title, subtitle, search box, then a promoted "AI Templates" row, then a
scannable list of icon + bold name + two-line gray description per entry.
No categories/tabs visible in this shot, just a flat searchable list with
one promoted item pinned to the top.

**Execution controls:** single bottom-center pill button, "Test workflow"
with a flask icon, plus an Active/Inactive toggle and Save button in the
top bar. No separate always-visible execution panel in this shot — the
top tab switcher (`Editor | Executions`) implies execution history is a
separate view, not a bottom drawer.

**Density / typography:** high density, small type, dark neutral palette
with a single accent color per node icon (matching the connector brand,
not a system accent) — very "developer tool," not decorative.

**Borrow:** the AI-node auxiliary-dependency pattern (dashed line + role
label) is a genuinely good idea for our `agent` node variant's Model/Tools
connections. The slide-in search-first library (no giant permanently-open
panel) maximizes canvas space. Error-as-badge (not full node recolor) is
a clean, low-noise error signal.

**Avoid:** the pure icon-only left rail gives no room for a studio
switcher or workspace context — fine for a single-purpose tool, not enough
for Crazydou's multi-studio IA (see
[ux-information-architecture](../../../skills/ux-information-architecture/SKILL.md)).

---

## 2. Dify — AI-focused canvas with execution trace

**Navigation model:** light theme, top bar breadcrumb (`Explore | Studio /
Fitness and Nutrition Expert`) plus a thin left icon rail switching between
build-canvas / logs / analytics views for *this specific app*. Studio-level
nav (Explore, Studio, Knowledge, Tools) lives in the very top bar.

**Canvas behavior:** light theme, dot grid, branching layout — a
`QUESTION CLASSIFIER` node fans out into three labeled branches
(`CLASS 1/2/3`) with the branch condition text sitting directly on the
connecting line, not hidden inside the node. This is the clearest example
across all six references of self-documenting branch logic on a canvas.

**Node appearance:** white cards, larger than n8n's, colored rounded-square
icon badges per node type (blue=Start, green=Classifier/Knowledge,
purple=LLM, orange=Answer). Every completed node carries a small green
checkmark badge top-right — this is the execution-status signal, layered
directly onto the same build-canvas rather than a separate diagram. Inside
each card: a model badge chip (e.g. `gpt-3.5-turbo` with a tiny provider
icon), then labeled field rows (`(x) query  REQUIRED`, `(x) memory`), then
a muted description sentence.

**Inspector behavior:** not visible in this shot (this is Run Mode, canvas
only) — but the node cards themselves double as a lightweight always-on
inspector for a few key fields, deferring deep config to a click-through.

**Execution controls:** `Run Mode` badge + `Test Run #2` label under the
breadcrumb; `Go back to editor` link to leave the trace view; the same
canvas is reused for both building and viewing a run, distinguished only
by the mode badge and the status checkmarks appearing on nodes.

**Minimap/controls:** bottom-left has a genuine minimap thumbnail plus a
zoom-percentage dropdown and a layout icon — more spatial-orientation
tooling than n8n shows here.

**Density / typography:** generous internal card padding, clear label/value
typographic hierarchy (small caps muted label over larger value), still
reads as professional/technical rather than consumer-soft.

**Borrow:** branch-condition labels living on the connector line, not
buried in a node; per-node status checkmark overlay so build and execution
share one canvas instead of forking into two views; field-row typography
(muted label above value) for our node "summary" content, matching the
"Node summary" rule already in
[workflow-editor](../../../skills/workflow-editor/SKILL.md).

**Avoid:** cards this size (image 2) at n8n's node count (image 1) would
sprawl badly — this density only works because Dify's example graph is
small. Our `compact` node variant exists precisely to prevent this at
scale.

---

## 3. Gumloop — inline-config "smart cards"

**Navigation model:** top bar only (logo, flow name, Add Interface, Add
Trigger, Live/Share/Save/Run). Bottom-right shows breadcrumb + workspace +
avatar, not top — chrome is minimal and pushed to the edges of the canvas.

**Canvas behavior:** very light lavender background, large pink circular
`+` FAB bottom-left for adding nodes at the current view. Numbered circles
(`1`) sit directly on connector lines between sequential nodes — a simple
sequence indicator distinct from Dify's semantic branch labels.

**Node appearance — the standout pattern:** nodes are **full inline
configuration forms**, not summaries. "Enrich Contact Information" shows
its actual input chips, a Yes/No toggle, and removable provider tag-chips
(`Apollo ×  EnrichLayer ×  Hunter.io ×`) directly on the canvas card —
no separate inspector needed to see or change common fields. Each card
also carries a `Loop Mode` toggle and a small expand icon in its header.

**Inspector behavior:** effectively absorbed into the node card for common
fields; a real side inspector likely exists for advanced/rare settings
(not shown here), matching the general "smart default inline, advanced in
a panel" pattern.

**Execution controls:** single `Run` button (magenta, top-right), `Live`
status pill next to it. A floating "Ask Gummie for help" pill bottom-left
is Gumloop's AI-assistant entry point sitting *inside* the canvas chrome,
not in a global sidebar.

**Density / typography:** the most spacious and consumer-friendly of the
six — soft pastel icon badges, generous padding, rounded corners well
past what [human-designed-ui](../../../skills/human-designed-ui/SKILL.md)
would want for Crazydou's default density, but genuinely effective at
making config approachable for non-technical fields.

**Borrow:** inline-editable common fields directly on the node card (for
*simple, few-field* nodes only) removes a click round-trip to the
inspector for the most common tweaks. The dedicated in-canvas AI-help
entry point is worth having for Crazydou AI.

**Avoid:** doing this for *every* node/field would blow out our node
footprint and defeat the compact/standard density rules already set in
[human-designed-ui](../../../skills/human-designed-ui/SKILL.md) and
[ui-design-system](../../../skills/ui-design-system/SKILL.md). This
pattern must be capacity-limited (see Section 6 below), not global.

---

## 4. Linear agent-chain editor (Relevance-AI/Lindy-style)

**Navigation model:** modal/overlay over the main canvas, not a separate
route — `Cancel`, undo/redo, zoom in top-left of the overlay.

**Canvas behavior:** a strictly **vertical, linear** chain — no free
branching, no ports: `Starting point` → `Instruction` → `Instruction` →
`+`. Each step is plain-language: *"Use [News Monitoring Agent]"* with the
referenced agent rendered as an inline mention chip, not a wired
port-to-port connection.

**Inspector behavior:** right panel opens for the step currently being
edited (`Edit 💡 Story Development Agent`), with a "Template for
communication" field using `{{variableName}}` mustache syntax rendered as
a highlighted chip inline in the textarea, and a per-variable "Describe
`X` for agent" explanation field directly below it. An `Use without
asking` toggle controls autonomy/approval for that step.

**Execution controls:** none visible here — this overlay is pure
configuration, not execution.

**Density / typography:** the sparsest of all six — one step visible at a
time in a vertical rhythm, plain sentence-based instructions instead of
technical field grids.

**Borrow:** this is the right *mental model* for simple, mostly-linear
agent chains and for a "describe what you want in plain language" editing
mode — a natural fit for **Crazydou AI**-assisted agent building (see
[agents-models-tools](../../../skills/agents-models-tools/SKILL.md)) where
a user types "create an SEO workflow" and gets a chain like this to
confirm/edit before it's dropped onto the real canvas. The `{{variable}}`
chip-in-textarea pattern is a clean, reusable template-input control.

**Avoid:** this is not a replacement for the free-form canvas — it has no
branching, no parallel paths, no visual overview. Treat it as an
**alternate view/mode** for agent-authoring, not the primary editor.

---

## 5. Zapier Canvas — diagram/org-chart style

**Navigation model:** top bar (`Canvas [Beta]` badge, outline/menu icon,
zoom %, editable title, collaborator avatars, Share, Options, Help). No
left sidebar visible in this shot at all — Canvas here reads as a
dedicated whiteboard surface, not embedded inside a broader app shell.

**Canvas behavior:** cream background, org-chart-style boxes connected by
thin gray arrows, with a **diamond decision node** (`?` → "Is customer
upmarket") branching into labeled paths (`Upmarket` / `Low-touch`) — same
idea as Dify's branch labels but drawn as a classic flowchart decision
shape rather than a labeled curve off a node.

**Node appearance:** rounded cards with a circular **person avatar**
top-left when the step represents a human/role (`Marketing manager`,
`Kristen Cooper`), versus a **Zap** card with an orange left-border accent
and an `⚡ Zap` pill label when the step is an actual automation. Steps
inside a Zap can be **collapsed/expanded** (`Hide steps`) showing a nested
mini-list (`Send nurture email`, `Wait 3 days`, `If no response notify
#channel`) each with its own small app icon — a card containing a
sub-sequence, not a set of separate canvas nodes.

**Collaboration — the standout pattern:** an inline **comment thread**
pinned to a canvas location (avatar, name, timestamp, `@mention`, reply
box), with a small floating avatar "cursor" marker nearby indicating who
is where — genuine Figma/Miro-style multiplayer commenting directly on the
workflow diagram.

**Execution controls:** none directly visible — this view reads as
planning/design rather than a live execution surface.

**Toolbar:** a floating pill at bottom-center, grouped into `Cursor`
(select, pan, connector, add-comment), `Basic` (rectangle, diamond, text),
`Apps` (zap, branch/filter, app, chat) — a Miro-style always-visible
bottom tool palette rather than a left node library.

**Borrow:** the decision-diamond shape reads faster than a plain branching
line for pure yes/no logic; collapsible step-groups-inside-a-card is a
strong pattern for keeping a multi-action automation from becoming a wall
of separate nodes; **inline canvas comments** are a genuinely valuable
collaboration primitive Crazydou doesn't have planned yet — worth adding
to Team/collaboration scope.

**Avoid:** the complete absence of app-level navigation chrome works for a
single "Beta" whiteboard product; Crazydou's canvas lives inside a real
navigation shell (studio switcher, section nav — see
[ux-information-architecture](../../../skills/ux-information-architecture/SKILL.md))
and shouldn't drop that just to feel spacious.

---

## 6. Pipedream-style developer stepper

**Navigation model:** vertical icon-only rail (search, comments, alerts,
history, settings, panel toggle, keyboard shortcuts) — the most minimal
of all six, purely utilitarian.

**Canvas behavior:** **not a 2D graph at all** — a strict vertical
pipeline: `trigger` → `+` → `check_for_id` (a Node.js code step) → `+` →
`get_spreadsheet_by_id` (a Google Sheets action step). Each step shows a
green checkmark once it has run successfully.

**Inspector behavior:** right panel is tabbed per step: `CONFIGURE` /
`SELECT EVENT` at the top, then a `RESULTS` section with a green success
banner and inline-code-styled guidance (`` Reference exports via the
`steps` object ``), then a second tab row (`Exports` / `Inputs` / `Logs` /
`Details`) showing a **collapsible JSON tree** with object counts in
braces (`context {19}`, `event {6}`).

**Execution controls:** implicit — results appear per-step as soon as a
test run happens; no separate global run button visible in this crop.

**Density / typography:** dense, monospace-leaning, code-first — this is
the one reference genuinely built for engineers debugging exact payloads,
not for visual workflow comprehension.

**Borrow:** the collapsible JSON/exports explorer with object counts is
exactly what Developer Studio needs for a `code`/`http`/`database`-type
node's raw output, and pairs with a Geist Mono treatment per
[ui-design-system](../../../skills/ui-design-system/SKILL.md). The
inline-code-styled guidance text (`` `steps` object ``) is a nice detail
for technical copy.

**Avoid:** the pure vertical stepper is wrong as Crazydou's primary
canvas — we need branching, parallel paths, and agent sub-graphs that a
strict linear pipeline can't express. This is the right shape for **one
node's advanced/raw-output tab**, not the whole editor.

---

## 7. Not visually verified (flagged, not analyzed from evidence)

- **Make** — known for a literal circular "map" diagram style with modules
  as circles and visual data-flow bubbles; no screenshot supplied here.
  Before building anything Make-inspired, get a real reference image.
- **Activepieces** — known as an open-source, simpler n8n-alternative with
  first-class MCP server support; no screenshot supplied.
- **Zapier's guided step builder** (as opposed to Canvas, which *is*
  covered above) — the linear "Trigger → Action → Action" wizard mode;
  not shown here.

Add real screenshots for these before treating any Make/Activepieces/
guided-Zapier claim as settled.

---

## 8. Platform positioning (as given, for reference)

| Platform | Primary strength (per brief) | Visually verified here? |
|---|---|---|
| n8n | Powerful node architecture | Yes |
| Make | Best workflow visualization | No |
| Zapier | Excellent onboarding/simplicity | Canvas only |
| Dify | Models/RAG/tools/tracing | Yes |
| Gumloop | Modern AI-first UX | Yes |
| Relevance AI | Agent management concepts | Yes (likely this family) |
| Pipedream | Code/API developer experience | Yes |
| Activepieces | Connectors/MCP/self-hosting | No |

---

## 9. Crazydou synthesis — concrete decisions

These decisions are now reflected in
[skills/workflow-editor/SKILL.md](../../../skills/workflow-editor/SKILL.md).

1. **One canvas engine, three editing modes**, all operating on the same
   underlying `NodeDefinition` graph (per
   [workflow-editor](../../../skills/workflow-editor/SKILL.md)):
   - **Graph mode** (default) — free-form @xyflow/react canvas, n8n/Zapier-
     style. Primary editing surface for all studios.
   - **Agent mode** — a vertical, linear, plain-language view (pattern 4)
     for authoring/reviewing a single agent's instruction chain, including
     Crazydou-AI-generated drafts before they're accepted onto the graph.
   - **Trace mode** — the *same graph*, execution-status overlay only
     (pattern 2's Dify approach) — not a separate diagram, just status
     badges + a run-scoped data panel over existing nodes.

2. **Node library stays left-docked per the existing spec, but becomes
   collapsible**, defaulting open ≥1440px and collapsed 1024–1440px, plus
   a `+`/⌘K quick-add search overlay (n8n pattern) as a fast path that
   doesn't require the panel open. This keeps the already-committed
   `Node Library | Canvas | Inspector` layout while adopting the
   canvas-space discipline every reference tool shows.

3. **Branch/condition nodes get a labeled connector line** (Dify) with an
   optional **decision-diamond shape** (Zapier) for pure boolean logic —
   both read the branch condition without opening the node.

4. **Error state = badge, not full-node recolor** (n8n) — a small warning
   icon overlaid on the node, consistent with the "status must not rely
   only on color" rule already in
   [seo-performance-accessibility](../../../skills/seo-performance-accessibility/SKILL.md).

5. **Inline "smart" fields are capacity-limited**: a node may show at most
   2–3 of its most-used fields inline on the card (Gumloop pattern) *only*
   when the `compact`/`standard` variant has room and the field count is
   small; everything else stays in the inspector. This is a constraint on
   the existing "Node summary" rule in
   [workflow-editor](../../../skills/workflow-editor/SKILL.md), not a
   replacement for it.

6. **Agent nodes keep dependency sub-nodes** (n8n's Model/Output-Parser
   pattern) for Model and Tool connections hanging off an `agent`-variant
   node via a labeled dashed line, instead of cramming provider config
   into the main node body. See
   [agents-models-tools](../../../skills/agents-models-tools/SKILL.md).

7. **Collapsible step-groups inside one card** (Zapier's Zap steps) is the
   pattern for a node that itself wraps a short fixed sub-sequence
   (common in SEO/Marketing multi-action steps) — avoids graph clutter
   for things that are conceptually "one step."

8. **A `code`/dev node type gets a Results tab with a collapsible JSON
   tree** (Pipedream) in the inspector, monospace via Geist Mono — scoped
   to Developer Studio and any node exposing raw output.

9. **Inline canvas comments** (Zapier) are added to the Team/collaboration
   backlog as a real primitive — pin a threaded comment to a canvas
   location, show a lightweight presence marker for other viewers. Not
   Phase 1, but the data model for runs/workflows should leave room for a
   `comments` relation now rather than retrofitting it later.

## 10. Phased build order (planning only — no code yet)

1. Canvas shell: @xyflow/react mounted in the already-agreed three-panel
   layout, pan/zoom/fit-view/minimap, empty-state only.
2. `NodeDefinition`-driven node renderer with `compact`/`standard`
   variants (no `agent` variant yet), drag from a *static* mock node list.
3. Collapsible node library panel + `+`/⌘K quick-add overlay, connection
   drawing/validation.
4. Inspector panel with the dynamic section list from
   [workflow-editor](../../../skills/workflow-editor/SKILL.md), backed by
   mock node data via the adapter pattern in
   [frontend-engineering](../../../skills/frontend-engineering/SKILL.md).
5. Execution/Trace mode: status badges on nodes, bottom execution panel,
   mock run data — no real execution yet.
6. `agent` node variant + Model/Tool dependency sub-nodes + Agent mode
   (linear editor) reusing the same node data.
7. Mobile Flow View per
   [mobile-responsive](../../../skills/mobile-responsive/SKILL.md) —
   built last, once the desktop data model is proven, not shrunk from it.

## 11. Missing assets

The six analyzed screenshots exist only as pasted images in the
conversation that produced this document — they are not yet files in this
repository. To keep this analysis reproducible and let future agents
re-inspect the source images directly, save them here as:

```
docs/references/ui/n8n-image-validation.png
docs/references/ui/dify-fitness-nutrition-expert.png
docs/references/ui/gumloop-lead-enrichment.png
docs/references/ui/agent-chain-editor.png
docs/references/ui/zapier-canvas-lead-triaged.png
docs/references/ui/pipedream-sheet-to-slack.png
```

Real reference images for **Make**, **Activepieces**, and **Zapier's
guided step builder** are still needed before any of their patterns are
treated as verified.

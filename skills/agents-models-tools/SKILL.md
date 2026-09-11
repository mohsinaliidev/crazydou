# Crazydou Agents, Models & Tools Skill

## Purpose

Define how AI agents, model connections, and tools are architected so they
work consistently across the workflow editor, Crazydou AI, and (later) MCP.
Pair with [workflow-editor](../workflow-editor/SKILL.md) for how the agent
node variant appears on canvas and [connectors-integrations](../connectors-integrations/SKILL.md)
for how tools map to connector actions.

## Core entities

**Agent** — a configured unit of: model + instructions + tools + knowledge
+ memory + output shape. An agent is a reusable definition, not something
rebuilt per workflow.

**Model** — a connection to an underlying LLM/media model provider
(Ollama, OpenAI, Anthropic, Google, Hugging Face, ComfyUI, Cloudflare AI
Gateway). Models are configured once as connections and referenced by id,
never hard-coded per agent.

**Tool** — a callable capability an agent can invoke: a connector action, a
knowledge/RAG lookup, or an MCP tool. Tools are schema-driven, matching the
`ToolDefinition` shape referenced in
[connectors-integrations](../connectors-integrations/SKILL.md).

## Agent node variant

In the workflow editor, an agent node is the `agent` variant of
`NodeDefinition` (see [workflow-editor](../workflow-editor/SKILL.md)) — not
a separate component system. Its inspector uses the same dynamic sections
(General, Inputs, Model, Instructions, Tools, Knowledge, Memory, Output,
Advanced), only showing sections relevant to that agent's configuration.

## Model abstraction

UI and workflow logic must depend on a generic model-connection concept,
never on a specific provider SDK. A model connection exposes: id, provider,
capability tags (text, vision, image-gen, video-gen, audio-gen, embeddings),
and status — not raw API keys (see [security-secrets](../security-secrets/SKILL.md)).
Swapping providers must not require UI changes, only a new connection.

## Tool calling and human approval

Tools can require human approval before executing (e.g. sending an email,
publishing a post, spending budget). Approval is a first-class execution
status (`waiting_approval`, see [workflow-editor](../workflow-editor/SKILL.md)),
not a side effect bolted onto success/error states.

## Knowledge / RAG

Knowledge sources (documents, URLs, connected apps) attach to an agent as a
retrieval tool, not as inline context dumped into the prompt. Model this as
its own entity so the same knowledge base can be reused across agents and
studios.

## MCP compatibility

Agents' tools should be expressible as MCP tool calls without a structural
rewrite: same id, description, input schema, and capability metadata as
internal `ToolDefinition`s. Do not build a separate parallel tool system
for MCP — extend the existing one. Do not build the MCP runtime itself
until it's actually needed (see [connectors-integrations](../connectors-integrations/SKILL.md)).

## Crazydou AI assistant

Crazydou AI is itself agent-shaped: a model + a set of platform-level tools
(create workflow, create agent, recommend tool, navigate, explain error,
recommend template). Phase 1 may simulate its reasoning with a mock intent
classifier, but the interface — prompt in, structured action/tool-call out
— must match what a real model-backed assistant would produce, so swapping
the mock for a real model is a backend change, not a UI rewrite. See
[backend-api](../backend-api/SKILL.md) for where that boundary lives.

## What not to build yet

- No custom model-serving infrastructure.
- No memory/vector store implementation — stub the interface only.
- No live MCP server/client runtime in Phase 1.
- No agent-to-agent orchestration framework — a single agent invoking tools
  is enough for the foundation phase.

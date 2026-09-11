# Crazydou Connectors & Integrations Skill

## Principle

One connector definition should eventually be usable by:

Workflow node
Agent tool
Crazydou AI
MCP tool
API action

Avoid implementing the same integration multiple times.

## Connector manifest

Connector should define:

id
name
category
description

auth

triggers
actions

capabilities

status

## Categories

General
Social
China
SEO
Development
AI
Media
Commerce
Communication
Data

## Capability-driven UI

Never assume all platforms expose the same features.

Example:

Connector A:
publish
analytics

Connector B:
account-read

Connector C:
commerce
payment

UI should only show capabilities that exist.

## Connection security

Frontend connection record:

id
connectorId
accountLabel
status

Never token or secret.

## MCP readiness

Connector actions should eventually map into generic ToolDefinition.

Do not build MCP runtime until required.

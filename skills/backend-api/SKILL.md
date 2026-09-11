# Crazydou Backend/API Skill

## Backend direction

Python
FastAPI
Pydantic
pydantic-settings

Phase 1 should remain simple.

Do not introduce distributed infrastructure before needed.

## Boundary

Frontend never owns:

API secrets
OAuth access tokens
OAuth refresh tokens
provider private keys
database credentials

Frontend uses connectionId.

## Layer structure

API routes
↓
services
↓
repositories
↓
connectors/providers

Avoid putting business logic directly in route handlers.

## Contracts

Backend should expose stable resources:

organizations
workspaces
projects
workflows
agents
models
connections
connectors
runs
files

## Phase 1

In-memory repositories are acceptable.

Real database comes later.

## Future readiness

Architecture should allow later:

PostgreSQL
Redis
Temporal
workers
queues

but do not implement them prematurely.

## API design

Version routes:

/api/v1/

Use predictable resource naming.

Return structured errors.

Keep execution details separate from workflow definitions.

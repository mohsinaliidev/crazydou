# Crazydou Security & Secrets Skill

## Core rule

The frontend never owns, stores, renders, or transmits raw secrets.

Never in frontend code, state, logs, or the browser at all:

- API secrets / provider private keys
- OAuth access tokens or refresh tokens
- database credentials
- webhook signing secrets

The frontend only ever handles a `connectionId` — an opaque reference to a
credential the backend owns. See [backend-api](../backend-api/SKILL.md) and
[connectors-integrations](../connectors-integrations/SKILL.md) for how
connections are modeled.

## OAuth architecture

- OAuth flows are initiated and completed server-side; the frontend
  redirects to a backend-issued authorization URL and lands on a backend
  callback, which exchanges the code for tokens itself.
- The frontend only ever learns the resulting connection's id, provider,
  account label, and status (`connected`, `expired`, `error`) — never the
  token.
- Reconnect/refresh flows follow the same pattern: frontend triggers,
  backend performs the token exchange.

## Environment variables

- `NEXT_PUBLIC_*` variables are the only ones ever readable from client
  code — treat everything with that prefix as public, even if it looks
  internal.
- Anything without the `NEXT_PUBLIC_` prefix must only be read in Server
  Components, Route Handlers, or Server Actions, never passed as a prop
  into a Client Component.
- Do not introduce a runtime-config pattern that smuggles server secrets
  into client bundles (Next.js 16 removed `serverRuntimeConfig`/
  `publicRuntimeConfig` entirely — see AGENTS.md for current guidance).

## Admin boundary

Admin routes (`app/(admin)/`, see
[ux-information-architecture](../ux-information-architecture/SKILL.md))
require their own authorization check on every request, independent of
normal user auth — being logged in is not being an admin. Never gate admin
UI with a client-side-only check; the backend must enforce it too.

## Frontend responsibilities vs backend responsibilities

Frontend:
- collects user input, displays connection status, triggers connect/
  disconnect actions
- never validates whether a secret is "safe" to display — it should never
  receive one to begin with

Backend:
- owns credential storage, encryption at rest, token refresh, and scoping
- enforces authorization (user vs admin, workspace membership) on every
  resource, not just at the UI layer

## Logging and error handling

- Never log full request/response bodies that could contain tokens or
  PII; redact known-sensitive fields before any client-side error
  reporting.
- Error messages shown to users must not leak internal identifiers, stack
  traces, or provider error payloads verbatim — surface a safe, mapped
  message instead.

## Dependencies and inputs

- Do not add a dependency that requires embedding a secret client-side to
  function.
- Treat all connector/webhook payloads as untrusted input; validate with
  Zod at the boundary rather than trusting shape implicitly (see
  [frontend-engineering](../frontend-engineering/SKILL.md)).

## Phase 1

No real credentials are needed for Phase 1 connectors — use mock
connection records (id, connectorId, accountLabel, status) so the UI and
data flow are exercised without ever touching a real secret.

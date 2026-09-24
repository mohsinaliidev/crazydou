# Crazydou Backend

Phase 4 backend foundation for Crazydou. This service is Node.js,
TypeScript, Express, Prisma, PostgreSQL, Redis-ready, JWT-secured, and
documented with Swagger.

The previous Python scaffold is still present for history, but Phase 4
runtime lives in `src/`.

## Run

```bash
pnpm install
cp backend/.env.example backend/.env
docker compose up -d postgres redis
pnpm --dir backend prisma:generate
pnpm --dir backend prisma:migrate
pnpm --dir backend prisma:seed
pnpm --dir backend dev
```

API: `http://localhost:8000/api/v1`

Docs: `http://localhost:8000/api/docs`

Health: `http://localhost:8000/api/v1/health`

Seed login:

- Email: `owner@crazydou.local`
- Password: `Crazydou123!`

## Frontend API Mode

Keep mock mode for isolated UI work:

```env
NEXT_PUBLIC_API_MODE=mock
```

Use the backend:

```env
NEXT_PUBLIC_API_MODE=http
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

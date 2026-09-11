# Crazydou Backend (Phase 1 scaffold)

Not required for the Next.js frontend to run — Phase 1 defaults to
`NEXT_PUBLIC_API_MODE=mock` and never depends on this service starting.
See `../skills/backend-api/SKILL.md`.

In-memory only. No database, no queue, no auth yet.

## Run

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Then `GET http://localhost:8000/api/v1/health`.

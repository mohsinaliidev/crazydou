from fastapi import APIRouter

router = APIRouter(tags=["connectors"])


@router.get("/connectors")
def list_connectors() -> list[dict]:
    return []


@router.get("/connections")
def list_connections() -> list[dict]:
    # Never returns tokens/secrets — connectionId + status only.
    # See skills/security-secrets/SKILL.md.
    return []

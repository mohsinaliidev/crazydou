from fastapi import APIRouter

router = APIRouter(tags=["agents"])


@router.get("/agents")
def list_agents() -> list[dict]:
    return []


@router.get("/models")
def list_models() -> list[dict]:
    return []

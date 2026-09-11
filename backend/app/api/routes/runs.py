from fastapi import APIRouter

router = APIRouter(tags=["runs"])


@router.get("/runs")
def list_runs() -> list[dict]:
    return []


@router.get("/runs/{run_id}")
def get_run(run_id: str) -> dict:
    return {"id": run_id, "status": "not_found"}

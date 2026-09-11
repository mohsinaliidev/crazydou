from fastapi import APIRouter

router = APIRouter(tags=["node-types"])


@router.get("/node-types")
def list_node_types() -> list[dict]:
    # Phase 1: the frontend owns the node registry (src/lib/mock/node-definitions.ts).
    # This endpoint exists so a future frontend build can fetch it from the
    # backend instead, without changing the NodeDefinition shape.
    return []

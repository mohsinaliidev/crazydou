from fastapi import APIRouter

from app.schemas.workflow import ComposeFlowRequest, ComposeFlowResponse, Workflow
from app.services.workflow_service import workflow_service

router = APIRouter(tags=["workflows"])


@router.get("/workflows", response_model=list[Workflow])
def list_workflows() -> list[Workflow]:
    return workflow_service.list_workflows()


@router.get("/workflows/{workflow_id}", response_model=Workflow)
def get_workflow(workflow_id: str) -> Workflow:
    return workflow_service.get_workflow(workflow_id)


@router.post("/workflows", response_model=Workflow)
def create_workflow(workflow: Workflow) -> Workflow:
    return workflow_service.save_workflow(workflow)


@router.patch("/workflows/{workflow_id}", response_model=Workflow)
def update_workflow(workflow_id: str, workflow: Workflow) -> Workflow:
    workflow.id = workflow_id
    return workflow_service.save_workflow(workflow)


@router.post("/workflows/{workflow_id}/run")
def run_workflow(workflow_id: str) -> dict[str, str]:
    return workflow_service.run_workflow(workflow_id)


@router.post("/assistant/compose-flow", response_model=ComposeFlowResponse)
def compose_flow(request: ComposeFlowRequest) -> ComposeFlowResponse:
    return workflow_service.compose_flow(request.prompt)

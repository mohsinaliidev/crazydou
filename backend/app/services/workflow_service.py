from fastapi import HTTPException

from app.repositories.workflow_repository import workflow_repository
from app.schemas.workflow import ComposeFlowResponse, Workflow


class WorkflowService:
    """Business logic lives here, not in route handlers.
    See skills/backend-api/SKILL.md.
    """

    def list_workflows(self) -> list[Workflow]:
        return workflow_repository.list()

    def get_workflow(self, workflow_id: str) -> Workflow:
        workflow = workflow_repository.get(workflow_id)
        if workflow is None:
            raise HTTPException(status_code=404, detail="Workflow not found")
        return workflow

    def save_workflow(self, workflow: Workflow) -> Workflow:
        workflow.version += 1
        return workflow_repository.save(workflow)

    def run_workflow(self, workflow_id: str) -> dict[str, str]:
        self.get_workflow(workflow_id)
        # Phase 1: no real execution runtime yet. The frontend simulates
        # execution client-side — see src/features/workflows/engine/fake-execution.ts.
        return {"run_id": f"run-{workflow_id}-stub"}

    def compose_flow(self, prompt: str) -> ComposeFlowResponse:
        # Phase 1: deterministic stub mirroring the frontend's mock
        # classifier — see src/features/workflows/engine/assistant.ts.
        # A real implementation calls a model here.
        return ComposeFlowResponse(
            workflow_id="wf-seo-content-engine",
            summary=f"Received: '{prompt}'. Backend flow composition is not implemented yet.",
        )


workflow_service = WorkflowService()

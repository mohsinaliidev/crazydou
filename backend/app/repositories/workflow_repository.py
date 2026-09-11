from app.schemas.workflow import Workflow

_SEED_SEO_WORKFLOW = Workflow(
    id="wf-seo-content-engine",
    name="SEO Content Engine",
    description="Research keywords, draft a brief, generate an article, and publish after approval.",
    status="active",
    folder="SEO",
    owner="Abdullah Azam",
    node_count=7,
    updated_at="2026-09-10T09:00:00Z",
    last_run_status="success",
    nodes=[],
    edges=[],
    version=1,
)


class WorkflowRepository:
    """In-memory only — no database in Phase 1. See skills/backend-api/SKILL.md."""

    def __init__(self) -> None:
        self._workflows: dict[str, Workflow] = {_SEED_SEO_WORKFLOW.id: _SEED_SEO_WORKFLOW}

    def list(self) -> list[Workflow]:
        return list(self._workflows.values())

    def get(self, workflow_id: str) -> Workflow | None:
        return self._workflows.get(workflow_id)

    def save(self, workflow: Workflow) -> Workflow:
        self._workflows[workflow.id] = workflow
        return workflow


workflow_repository = WorkflowRepository()

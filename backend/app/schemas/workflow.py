from pydantic import BaseModel


class WorkflowNode(BaseModel):
    id: str
    type: str
    position: dict[str, float]
    data: dict


class WorkflowEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str | None = None


class WorkflowSummary(BaseModel):
    id: str
    name: str
    description: str
    status: str
    folder: str
    owner: str
    node_count: int
    updated_at: str
    last_run_status: str | None = None


class Workflow(WorkflowSummary):
    nodes: list[WorkflowNode]
    edges: list[WorkflowEdge]
    version: int


class ComposeFlowRequest(BaseModel):
    prompt: str


class ComposeFlowResponse(BaseModel):
    workflow_id: str
    summary: str

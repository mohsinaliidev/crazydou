import { WorkflowEditor } from "@/features/workflows/components/workflow-editor";

export default async function WorkflowEditorPage(props: PageProps<"/automations/[workflowId]">) {
  const { workflowId } = await props.params;
  return (
    <div className="h-full">
      <WorkflowEditor key={workflowId} workflowId={workflowId} />
    </div>
  );
}

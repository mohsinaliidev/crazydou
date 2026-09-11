import { RunDetail } from "@/features/runs/components/run-detail";

export default async function RunDetailPage(props: PageProps<"/runs/[runId]">) {
  const { runId } = await props.params;
  return <RunDetail runId={runId} />;
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ReactFlowProvider,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  type OnConnect,
} from "@xyflow/react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Canvas } from "@/features/workflows/components/canvas";
import { NodeLibrary } from "@/features/workflows/components/library/node-library";
import { Inspector } from "@/features/workflows/components/inspector/inspector";
import { ExecutionPanel } from "@/features/workflows/components/execution/execution-panel";
import { MobileWorkflowView } from "@/features/workflows/components/mobile-workflow-view";
import { WorkflowToolbar } from "@/features/workflows/components/workflow-toolbar";
import { WorkflowStartState } from "@/features/workflows/components/workflow-start-state";
import { runFakeExecution } from "@/features/workflows/engine/fake-execution";
import { fromRfNodes, fromRfEdges, toRfEdges, toRfNodes } from "@/features/workflows/engine/rf-adapters";
import { useNodeDefinitions, useSaveWorkflow, useWorkflow } from "@/features/workflows/api/hooks";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import { useIsMobile } from "@/lib/hooks/use-media-query";
import { Boxes } from "lucide-react";
import type { NodeDefinition, WorkflowNodeData } from "@/types";

export function WorkflowEditor({ workflowId }: { workflowId: string }) {
  const { data: workflow, isLoading } = useWorkflow(workflowId);
  const { data: definitions = [] } = useNodeDefinitions();

  if (isLoading) {
    return (
      <div className="flex h-full flex-col">
        <Skeleton className="h-11 w-full" />
        <div className="flex flex-1 gap-2 p-2">
          <Skeleton className="h-full w-64" />
          <Skeleton className="h-full flex-1" />
          <Skeleton className="h-full w-80" />
        </div>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState icon={Boxes} title="Workflow not found" description="It may have been deleted or never existed." />
      </div>
    );
  }

  return (
    <ReactFlowProvider>
      <WorkflowEditorCanvas workflow={workflow} definitions={definitions} />
    </ReactFlowProvider>
  );
}

function WorkflowEditorCanvas({
  workflow,
  definitions,
}: {
  workflow: NonNullable<ReturnType<typeof useWorkflow>["data"]>;
  definitions: NodeDefinition[];
}) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const [nodes, setNodes] = useState<Node<WorkflowNodeData>[]>(() => toRfNodes(workflow.nodes));
  const [edges, setEdges] = useState<Edge[]>(() => toRfEdges(workflow.edges));
  const [status, setStatus] = useState(workflow.status);

  const isLibraryOpen = useWorkflowEditorStore((s) => s.isLibraryOpen);
  const isInspectorOpen = useWorkflowEditorStore((s) => s.isInspectorOpen);
  const selectedNodeId = useWorkflowEditorStore((s) => s.selectedNodeId);
  const isRunning = useWorkflowEditorStore((s) => s.isRunning);
  const executionStatuses = useWorkflowEditorStore((s) => s.executionStatuses);
  const setRunning = useWorkflowEditorStore((s) => s.setRunning);
  const setNodeStatus = useWorkflowEditorStore((s) => s.setNodeStatus);
  const setNodeOutput = useWorkflowEditorStore((s) => s.setNodeOutput);
  const resetExecution = useWorkflowEditorStore((s) => s.resetExecution);
  const setLibraryOpen = useWorkflowEditorStore((s) => s.setLibraryOpen);

  const saveMutation = useSaveWorkflow();

  const displayEdges = useMemo(
    () => edges.map((edge) => ({ ...edge, animated: executionStatuses[edge.target] === "running" })),
    [edges, executionStatuses],
  );

  useEffect(() => {
    resetExecution();
  }, [workflow.id, resetExecution]);

  const onNodesChange = useCallback(
    (changes: NodeChange<Node<WorkflowNodeData>>[]) =>
      setNodes((current) => applyNodeChanges(changes, current)),
    [],
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((current) => applyEdgeChanges(changes, current)),
    [],
  );
  const onConnect: OnConnect = useCallback(
    (connection) => setEdges((current) => addEdge(connection, current)),
    [],
  );

  const addNode = useCallback((definition: NodeDefinition) => {
    setNodes((current) => {
      const index = current.length;
      const newNode: Node<WorkflowNodeData> = {
        id: `${definition.id}-${Date.now()}`,
        type: definition.variant,
        position: { x: 120 + (index % 4) * 260, y: 400 + Math.floor(index / 4) * 160 },
        data: { definitionId: definition.id, label: definition.name, values: {} },
      };
      return [...current, newNode];
    });
  }, []);

  const duplicateNode = useCallback((nodeId: string) => {
    setNodes((current) => {
      const source = current.find((node) => node.id === nodeId);
      if (!source) return current;
      const copy: Node<WorkflowNodeData> = {
        ...source,
        id: `${source.data.definitionId}-${Date.now()}`,
        position: { x: source.position.x + 40, y: source.position.y + 40 },
        selected: false,
      };
      return [...current, copy];
    });
  }, []);

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((current) => current.filter((node) => node.id !== nodeId));
    setEdges((current) => current.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
  }, []);

  const selectedNode = useMemo(
    () => (selectedNodeId ? fromRfNodes(nodes).find((n) => n.id === selectedNodeId) : undefined),
    [nodes, selectedNodeId],
  );

  function updateSelectedNode(mutate: (data: WorkflowNodeData) => WorkflowNodeData) {
    if (!selectedNodeId) return;
    setNodes((current) =>
      current.map((node) => (node.id === selectedNodeId ? { ...node, data: mutate(node.data) } : node)),
    );
  }

  function handleSave() {
    saveMutation.mutate(
      {
        ...workflow,
        status,
        nodes: fromRfNodes(nodes),
        edges: fromRfEdges(edges),
      },
      {
        onSuccess: () => toast.success("Workflow saved"),
        onError: () => toast.error("Could not save workflow"),
      },
    );
  }

  function handleRun() {
    resetExecution();
    setRunning(true);
    runFakeExecution(fromRfNodes(nodes), fromRfEdges(edges), {
      onNodeStatus: setNodeStatus,
      onNodeOutput: setNodeOutput,
      onComplete: () => setRunning(false),
    });
  }

  function handlePublish() {
    setStatus("active");
    toast.success("Workflow published");
  }

  function handleDrop(event: React.DragEvent) {
    event.preventDefault();
    const definitionId = event.dataTransfer.getData("application/crazydou-node");
    const definition = definitions.find((d) => d.id === definitionId);
    if (definition) addNode(definition);
  }

  return (
    <div className="flex h-full flex-col">
      <WorkflowToolbar
        name={workflow.name}
        status={status}
        version={workflow.version}
        isSaving={saveMutation.isPending}
        isRunning={isRunning}
        definitions={definitions}
        onAddNode={addNode}
        onSave={handleSave}
        onRun={handleRun}
        onPublish={handlePublish}
      />
      {nodes.length === 0 ? (
        <WorkflowStartState
          onAddTrigger={() => setLibraryOpen(true)}
          onUseTemplate={() => router.push("/community")}
        />
      ) : isMobile ? (
        <MobileWorkflowView
          nodes={fromRfNodes(nodes)}
          onChangeLabel={(label) => updateSelectedNode((data) => ({ ...data, label }))}
          onChangeField={(fieldId, value) =>
            updateSelectedNode((data) => ({
              ...data,
              values: { ...data.values, [fieldId]: value },
            }))
          }
        />
      ) : (
      <ResizablePanelGroup orientation="vertical" className="flex-1">
        <ResizablePanel defaultSize={75} minSize={40}>
          <ResizablePanelGroup orientation="horizontal">
            {isLibraryOpen && (
              <>
                <ResizablePanel defaultSize={20} minSize={14} maxSize={32}>
                  <NodeLibrary definitions={definitions} onAddNode={addNode} />
                </ResizablePanel>
                <ResizableHandle />
              </>
            )}
            <ResizablePanel defaultSize={60} minSize={30}>
              <div className="h-full" onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}>
                <Canvas
                  nodes={nodes}
                  edges={displayEdges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onDuplicateNode={duplicateNode}
                  onDeleteNode={deleteNode}
                />
              </div>
            </ResizablePanel>
            {isInspectorOpen && (
              <>
                <ResizableHandle />
                <ResizablePanel defaultSize={20} minSize={16} maxSize={34}>
                  <Inspector
                    node={selectedNode}
                    onChangeLabel={(label) => updateSelectedNode((data) => ({ ...data, label }))}
                    onChangeField={(fieldId, value) =>
                      updateSelectedNode((data) => ({
                        ...data,
                        values: { ...data.values, [fieldId]: value },
                      }))
                    }
                  />
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={25} minSize={8} maxSize={45}>
          <ExecutionPanel nodes={fromRfNodes(nodes)} />
        </ResizablePanel>
      </ResizablePanelGroup>
      )}
    </div>
  );
}

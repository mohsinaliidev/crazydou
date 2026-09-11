"use client";

import { useCallback, useState } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import { nodeTypes } from "@/features/workflows/components/nodes/node-types";
import { NodeContextMenu } from "@/features/workflows/components/node-context-menu";
import type { WorkflowNodeData } from "@/types";

interface CanvasProps {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
  onNodesChange: OnNodesChange<Node<WorkflowNodeData>>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  onDuplicateNode: (nodeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
}

export function Canvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onDuplicateNode,
  onDeleteNode,
}: CanvasProps) {
  const selectNode = useWorkflowEditorStore((s) => s.selectNode);
  const selectEdge = useWorkflowEditorStore((s) => s.selectEdge);
  const [contextMenu, setContextMenu] = useState<{ nodeId: string; x: number; y: number } | null>(null);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => selectNode(node.id),
    [selectNode],
  );
  const handleEdgeClick = useCallback(
    (_: React.MouseEvent, edge: Edge) => selectEdge(edge.id),
    [selectEdge],
  );
  const handlePaneClick = useCallback(() => {
    selectNode(null);
    setContextMenu(null);
  }, [selectNode]);
  const handleNodeContextMenu = useCallback((event: React.MouseEvent, node: Node) => {
    event.preventDefault();
    setContextMenu({ nodeId: node.id, x: event.clientX, y: event.clientY });
  }, []);

  // The `fitView` boolean prop fits against the container's size at mount
  // time, but the surrounding ResizablePanelGroup settles its layout in a
  // later paint — fitting immediately can compute node positions against a
  // stale container width. Re-fit one frame after the instance is ready,
  // by which point the panel layout has settled.
  const handleInit = useCallback((instance: ReactFlowInstance<Node<WorkflowNodeData>, Edge>) => {
    requestAnimationFrame(() => instance.fitView());
  }, []);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeClick={handleNodeClick}
      onEdgeClick={handleEdgeClick}
      onPaneClick={handlePaneClick}
      onNodeContextMenu={handleNodeContextMenu}
      onInit={handleInit}
      fitView
      minZoom={0.2}
      maxZoom={1.5}
      defaultEdgeOptions={{ type: "smoothstep" }}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={16} size={1} className="!bg-background" />
      <Controls showInteractive={false} className="!shadow-none [&_button]:!border-border [&_button]:!bg-surface" />
      <MiniMap
        pannable
        zoomable
        className="!bg-surface !border !border-border"
        maskColor="color-mix(in oklch, var(--background), transparent 60%)"
      />
      {contextMenu && (
        <NodeContextMenu
          nodeId={contextMenu.nodeId}
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onDuplicate={onDuplicateNode}
          onDelete={onDeleteNode}
        />
      )}
    </ReactFlow>
  );
}

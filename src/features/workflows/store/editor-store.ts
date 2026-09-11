import { create } from "zustand";
import type { ExecutionStatus } from "@/types";

export type EditingMode = "graph" | "agent" | "trace";

interface WorkflowEditorState {
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  isLibraryOpen: boolean;
  isInspectorOpen: boolean;
  isExecutionPanelOpen: boolean;
  mode: EditingMode;
  isRunning: boolean;
  executionStatuses: Record<string, ExecutionStatus>;
  nodeOutputs: Record<string, unknown>;

  selectNode: (id: string | null) => void;
  selectEdge: (id: string | null) => void;
  toggleLibrary: () => void;
  setLibraryOpen: (open: boolean) => void;
  toggleInspector: () => void;
  toggleExecutionPanel: () => void;
  setMode: (mode: EditingMode) => void;
  setRunning: (running: boolean) => void;
  setNodeStatus: (nodeId: string, status: ExecutionStatus) => void;
  setNodeOutput: (nodeId: string, output: unknown) => void;
  resetExecution: () => void;
}

export const useWorkflowEditorStore = create<WorkflowEditorState>((set) => ({
  selectedNodeId: null,
  selectedEdgeId: null,
  isLibraryOpen: true,
  isInspectorOpen: true,
  isExecutionPanelOpen: true,
  mode: "graph",
  isRunning: false,
  executionStatuses: {},
  nodeOutputs: {},

  selectNode: (id) => set({ selectedNodeId: id, selectedEdgeId: null }),
  selectEdge: (id) => set({ selectedEdgeId: id, selectedNodeId: null }),
  toggleLibrary: () => set((state) => ({ isLibraryOpen: !state.isLibraryOpen })),
  setLibraryOpen: (open) => set({ isLibraryOpen: open }),
  toggleInspector: () => set((state) => ({ isInspectorOpen: !state.isInspectorOpen })),
  toggleExecutionPanel: () =>
    set((state) => ({ isExecutionPanelOpen: !state.isExecutionPanelOpen })),
  setMode: (mode) => set({ mode }),
  setRunning: (running) => set({ isRunning: running }),
  setNodeStatus: (nodeId, status) =>
    set((state) => ({ executionStatuses: { ...state.executionStatuses, [nodeId]: status } })),
  setNodeOutput: (nodeId, output) =>
    set((state) => ({ nodeOutputs: { ...state.nodeOutputs, [nodeId]: output } })),
  resetExecution: () => set({ executionStatuses: {}, nodeOutputs: {}, isRunning: false }),
}));

import type { NodeTypes } from "@xyflow/react";
import { AgentNode } from "./agent-node";
import { CompactNode } from "./compact-node";
import { StandardNode } from "./standard-node";

/** react-flow `type` maps to a NodeDefinition variant, never a per-connector component. */
export const nodeTypes: NodeTypes = {
  compact: CompactNode,
  standard: StandardNode,
  agent: AgentNode,
};

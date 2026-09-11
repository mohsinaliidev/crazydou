import { getNodeDefinition } from "@/lib/mock/node-definitions";
import type {
  NodeVariant,
  WorkflowEdgeRecord,
  WorkflowNodeRecord,
} from "@/types";

interface FlowStep {
  id: string;
  definitionId: string;
  label: string;
  values?: Record<string, string | number | boolean | string[]>;
}

interface FlowGraph {
  nodes: WorkflowNodeRecord[];
  edges: WorkflowEdgeRecord[];
}

const X_STEP = 280;
const Y_BASE = 160;

/** Build a strictly linear left-to-right chain of steps. */
function buildLinearFlow(steps: FlowStep[]): FlowGraph {
  const nodes: WorkflowNodeRecord[] = steps.map((step, index) => {
    const definition = getNodeDefinition(step.definitionId);
    const variant: NodeVariant = definition?.variant ?? "standard";
    return {
      id: step.id,
      type: variant,
      position: { x: index * X_STEP, y: Y_BASE },
      data: {
        definitionId: step.definitionId,
        label: step.label,
        values: step.values ?? {},
      },
    };
  });

  const edges: WorkflowEdgeRecord[] = steps.slice(1).map((step, index) => ({
    id: `${steps[index].id}-${step.id}`,
    source: steps[index].id,
    target: step.id,
  }));

  return { nodes, edges };
}

export function buildSeoContentFlow(): FlowGraph {
  return buildLinearFlow([
    { id: "trigger", definitionId: "core.trigger.manual", label: "Manual Trigger" },
    { id: "keywords", definitionId: "seo.keyword-research", label: "Keyword Research", values: { country: "US", resultsLimit: 100 } },
    { id: "strategist", definitionId: "ai.agent", label: "SEO Strategist", values: { agentId: "seo-strategist", model: "crazydou-local-70b" } },
    { id: "brief", definitionId: "seo.content-brief", label: "Content Brief" },
    { id: "article", definitionId: "ai.content-generator", label: "Article Generator", values: { model: "claude-sonnet-5", tone: "professional" } },
    { id: "approval", definitionId: "human.approval", label: "Human Approval" },
    { id: "publish", definitionId: "core.action.wordpress-publish", label: "Publish to WordPress", values: { site: "crazydou-blog", status: "draft" } },
  ]);
}

export function buildVideoFlow(): FlowGraph {
  return buildLinearFlow([
    { id: "trigger", definitionId: "core.trigger.manual", label: "Product Input" },
    { id: "research", definitionId: "ai.agent", label: "Research Agent", values: { agentId: "research-agent" } },
    { id: "script", definitionId: "ai.llm", label: "Script Agent", values: { model: "claude-sonnet-5" } },
    { id: "image", definitionId: "media.image-generator", label: "Image Generator" },
    { id: "voice", definitionId: "media.audio-generator", label: "Voice Generator" },
    { id: "video", definitionId: "media.video-generator", label: "Video Generator", values: { durationSeconds: 30 } },
    { id: "approval", definitionId: "human.approval", label: "Approval" },
  ]);
}

export function buildMarketingFlow(): FlowGraph {
  return buildLinearFlow([
    { id: "brief", definitionId: "marketing.campaign", label: "Campaign Brief" },
    { id: "audience", definitionId: "ai.agent", label: "Audience Research", values: { agentId: "marketing-analyst" } },
    { id: "creative", definitionId: "media.image-generator", label: "Creative Agent" },
    { id: "copy", definitionId: "ai.llm", label: "Copy Generator", values: { model: "claude-sonnet-5" } },
    { id: "approval", definitionId: "human.approval", label: "Approval" },
    { id: "ads", definitionId: "marketing.meta-ads", label: "Meta Ads", values: { budget: 50 } },
  ]);
}

export function buildChinaFlow(): FlowGraph {
  const trigger: FlowStep = { id: "trigger", definitionId: "core.trigger.manual", label: "Product Input" };
  const localize: FlowStep = { id: "localize", definitionId: "china.localization-agent", label: "Localization Agent", values: { agentId: "china-market-agent" } };
  const approval: FlowStep = { id: "approval", definitionId: "human.approval", label: "Human Approval" };
  const router: FlowStep = { id: "router", definitionId: "core.router", label: "Router" };
  const wechat: FlowStep = { id: "wechat", definitionId: "china.wechat-publish", label: "WeChat" };
  const douyin: FlowStep = { id: "douyin", definitionId: "china.douyin-publish", label: "Douyin" };
  const xhs: FlowStep = { id: "xhs", definitionId: "china.xiaohongshu-publish", label: "Xiaohongshu" };

  const steps = [trigger, localize, approval, router];
  const base = buildLinearFlow(steps);

  const branchY = [Y_BASE - 120, Y_BASE, Y_BASE + 120];
  const branchNodes: WorkflowNodeRecord[] = [wechat, douyin, xhs].map((step, index) => ({
    id: step.id,
    type: getNodeDefinition(step.definitionId)?.variant ?? "standard",
    position: { x: 4 * X_STEP, y: branchY[index] },
    data: { definitionId: step.definitionId, label: step.label, values: {} },
  }));

  const branchEdges: WorkflowEdgeRecord[] = [
    { id: "router-wechat", source: "router", target: "wechat", label: "WeChat" },
    { id: "router-douyin", source: "router", target: "douyin", label: "Douyin" },
    { id: "router-xhs", source: "router", target: "xhs", label: "Xiaohongshu" },
  ];

  return {
    nodes: [...base.nodes, ...branchNodes],
    edges: [...base.edges, ...branchEdges],
  };
}

export function buildDeveloperFlow(): FlowGraph {
  return buildLinearFlow([
    { id: "trigger", definitionId: "developer.github-trigger", label: "GitHub Trigger" },
    { id: "agent", definitionId: "developer.agent", label: "Developer Agent", values: { agentId: "developer-agent" } },
    { id: "tests", definitionId: "developer.tests", label: "Tests" },
    { id: "qa", definitionId: "ai.agent", label: "QA Agent", values: { agentId: "qa-agent" } },
    { id: "review", definitionId: "human.approval", label: "Human Review" },
    { id: "pr", definitionId: "developer.create-pr", label: "Create Pull Request" },
  ]);
}

export function buildLeadQualificationFlow(): FlowGraph {
  return buildLinearFlow([
    { id: "trigger", definitionId: "core.trigger.webhook", label: "New Lead" },
    { id: "enrich", definitionId: "data.transform", label: "Enrich Lead" },
    { id: "classify", definitionId: "ai.classifier", label: "Classify Intent", values: { classes: ["hot", "warm", "cold"] } },
    { id: "notify", definitionId: "core.action.wordpress-publish", label: "Notify Sales" },
  ]);
}

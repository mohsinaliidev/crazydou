import { AGENTS } from "@/lib/mock/agents";
import { CONNECTIONS } from "@/lib/mock/connections";
import { CONNECTORS } from "@/lib/mock/connectors";
import { ENVIRONMENTS } from "@/lib/mock/environments";
import { MODELS } from "@/lib/mock/models";
import { MARKETING_WORKSPACE } from "@/lib/mock/marketing";
import { NODE_DEFINITIONS } from "@/lib/mock/node-definitions";
import { NOTIFICATIONS } from "@/lib/mock/notifications";
import { RUNS } from "@/lib/mock/runs";
import { TEAM_MEMBERS } from "@/lib/mock/team";
import { TEMPLATES } from "@/lib/mock/templates";
import { WORKFLOWS, getWorkflow } from "@/lib/mock/workflows";
import { classifyPrompt } from "@/features/workflows/engine/assistant";
import type {
  Agent,
  ConnectionRecord,
  EnvironmentRecord,
  NotificationRecord,
  TeamMember,
  WorkflowRecord,
  WorkflowVersionRecord,
} from "@/types";
import type { CrazydouApiAdapter } from "./adapter";

function delay<T>(value: T, ms = 220): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/** In-memory mutable copy so edits in the editor persist for the session. */
const workflowStore = new Map<string, WorkflowRecord>(
  WORKFLOWS.map((workflow) => [workflow.id, workflow]),
);

const versionStore = new Map<string, WorkflowVersionRecord[]>(
  WORKFLOWS.map((workflow) => [
    workflow.id,
    [{ workflowId: workflow.id, version: 1, summary: "Initial version", createdAt: workflow.updatedAt }],
  ]),
);

const agentStore = new Map<string, Agent>(AGENTS.map((agent) => [agent.id, agent]));
const teamStore = new Map<string, TeamMember>(TEAM_MEMBERS.map((member) => [member.id, member]));
const connectionStore = new Map<string, ConnectionRecord>(
  CONNECTIONS.map((connection) => [connection.id, connection]),
);
const environmentStore = new Map<string, EnvironmentRecord>(
  ENVIRONMENTS.map((env) => [env.id, env]),
);
const notificationStore = new Map<string, NotificationRecord>(
  NOTIFICATIONS.map((notification) => [notification.id, notification]),
);

export const mockAdapter: CrazydouApiAdapter = {
  async listNodeDefinitions() {
    return delay(NODE_DEFINITIONS);
  },

  async listWorkflows() {
    return delay(Array.from(workflowStore.values()));
  },

  async getWorkflow(id) {
    return delay(workflowStore.get(id) ?? getWorkflow(id) ?? null);
  },

  async createWorkflow(name) {
    const id = `wf-${Date.now()}`;
    const workflow: WorkflowRecord = {
      id,
      name: name?.trim() || "Untitled Automation",
      description: "",
      status: "draft",
      folder: "Unsorted",
      owner: "Abdullah Azam",
      updatedAt: new Date().toISOString(),
      nodeCount: 0,
      version: 1,
      nodes: [],
      edges: [],
    };
    workflowStore.set(id, workflow);
    return delay(workflow, 150);
  },

  async saveWorkflow(workflow) {
    const next: WorkflowRecord = { ...workflow, version: workflow.version + 1 };
    workflowStore.set(workflow.id, next);
    const versions = versionStore.get(workflow.id) ?? [];
    versions.push({
      workflowId: workflow.id,
      version: next.version,
      summary: `Updated ${next.nodeCount} node${next.nodeCount === 1 ? "" : "s"}`,
      createdAt: new Date().toISOString(),
    });
    versionStore.set(workflow.id, versions);
    return delay(next, 120);
  },

  async runWorkflow(id) {
    return delay({ runId: `run-${id}-${Date.now()}` }, 120);
  },

  async duplicateWorkflow(id) {
    const source = workflowStore.get(id);
    if (!source) throw new Error(`Workflow ${id} not found`);
    const newId = `wf-${Date.now()}`;
    const copy: WorkflowRecord = {
      ...source,
      id: newId,
      name: `${source.name} (copy)`,
      status: "draft",
      updatedAt: new Date().toISOString(),
      version: 1,
    };
    workflowStore.set(newId, copy);
    versionStore.set(newId, [{ workflowId: newId, version: 1, summary: `Duplicated from ${source.name}`, createdAt: copy.updatedAt }]);
    return delay(copy, 200);
  },

  async archiveWorkflow(id) {
    const workflow = workflowStore.get(id);
    if (!workflow) throw new Error(`Workflow ${id} not found`);
    const next: WorkflowRecord = { ...workflow, status: "archived", updatedAt: new Date().toISOString() };
    workflowStore.set(id, next);
    return delay(next, 150);
  },

  async deleteWorkflow(id) {
    workflowStore.delete(id);
    versionStore.delete(id);
    return delay(undefined, 150);
  },

  async listWorkflowVersions(id) {
    return delay([...(versionStore.get(id) ?? [])].reverse());
  },

  async restoreWorkflowVersion(id, version) {
    const workflow = workflowStore.get(id);
    if (!workflow) throw new Error(`Workflow ${id} not found`);
    const next: WorkflowRecord = { ...workflow, version: workflow.version + 1, updatedAt: new Date().toISOString() };
    workflowStore.set(id, next);
    const versions = versionStore.get(id) ?? [];
    versions.push({
      workflowId: id,
      version: next.version,
      summary: `Restored version ${version}`,
      createdAt: next.updatedAt,
    });
    versionStore.set(id, versions);
    return delay(next, 200);
  },

  async listAgents() {
    return delay(Array.from(agentStore.values()));
  },

  async getAgent(id) {
    return delay(agentStore.get(id) ?? null);
  },

  async createAgent() {
    const id = `agent-${Date.now()}`;
    const agent: Agent = {
      id,
      name: "New Agent",
      role: "Describe what this agent does",
      description: "",
      primaryModel: "claude-sonnet-5",
      temperature: 0.4,
      systemInstructions: "You are a helpful assistant.",
      tools: [],
      knowledge: [],
      memory: "session",
      status: "draft",
    };
    agentStore.set(id, agent);
    return delay(agent, 150);
  },

  async updateAgent(agent) {
    agentStore.set(agent.id, agent);
    return delay(agent, 150);
  },

  async sendAgentTestMessage(agentId, message) {
    const agent = agentStore.get(agentId);
    const trimmed = message.trim();
    const reply = agent
      ? `${agent.name}: Using ${agent.primaryModel} (temp ${agent.temperature}). Simulated reply to "${trimmed}" based on: ${agent.systemInstructions}`
      : `Simulated reply to "${trimmed}".`;
    return delay({ reply }, 500);
  },

  async listModels() {
    return delay(MODELS);
  },

  async listConnectors() {
    return delay(CONNECTORS);
  },

  async listConnections() {
    return delay(Array.from(connectionStore.values()));
  },

  async testConnection(id) {
    const connection = connectionStore.get(id);
    if (!connection) throw new Error(`Connection ${id} not found`);
    const next: ConnectionRecord = { ...connection, updatedAt: new Date().toISOString() };
    connectionStore.set(id, next);
    return delay(next, 600);
  },

  async reconnectConnection(id) {
    const connection = connectionStore.get(id);
    if (!connection) throw new Error(`Connection ${id} not found`);
    const next: ConnectionRecord = { ...connection, status: "connected", updatedAt: new Date().toISOString() };
    connectionStore.set(id, next);
    return delay(next, 500);
  },

  async deleteConnection(id) {
    connectionStore.delete(id);
    return delay(undefined, 150);
  },

  async listRuns() {
    return delay(RUNS);
  },

  async getRun(id) {
    return delay(RUNS.find((run) => run.id === id) ?? null);
  },

  async listTeamMembers() {
    return delay(Array.from(teamStore.values()));
  },

  async inviteTeamMember(email, role) {
    const id = `member-${Date.now()}`;
    const initials = email
      .split("@")[0]
      .split(/[._-]/)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .slice(0, 2)
      .join("") || "??";
    const member: TeamMember = {
      id,
      name: email.split("@")[0],
      email,
      role,
      status: "invited",
      avatarInitials: initials,
      joinedAt: new Date().toISOString(),
    };
    teamStore.set(id, member);
    return delay(member, 250);
  },

  async updateTeamMemberRole(id, role) {
    const member = teamStore.get(id);
    if (!member) throw new Error(`Team member ${id} not found`);
    const next: TeamMember = { ...member, role };
    teamStore.set(id, next);
    return delay(next, 150);
  },

  async removeTeamMember(id) {
    teamStore.delete(id);
    return delay(undefined, 150);
  },

  async listEnvironments() {
    return delay(Array.from(environmentStore.values()));
  },

  async upsertEnvironmentVariable(envId, variable) {
    const env = environmentStore.get(envId);
    if (!env) throw new Error(`Environment ${envId} not found`);
    const variables = env.variables.filter((v) => v.key !== variable.key);
    variables.push(variable);
    const next: EnvironmentRecord = { ...env, variables };
    environmentStore.set(envId, next);
    return delay(next, 150);
  },

  async deleteEnvironmentVariable(envId, key) {
    const env = environmentStore.get(envId);
    if (!env) throw new Error(`Environment ${envId} not found`);
    const next: EnvironmentRecord = { ...env, variables: env.variables.filter((v) => v.key !== key) };
    environmentStore.set(envId, next);
    return delay(next, 150);
  },

  async listTemplates() {
    return delay(TEMPLATES);
  },

  async installTemplate(id) {
    const template = TEMPLATES.find((t) => t.id === id);
    if (!template) throw new Error(`Template ${id} not found`);
    const source = workflowStore.get(template.workflowId);
    if (!source) throw new Error(`Source workflow ${template.workflowId} not found`);
    const newId = `wf-${Date.now()}`;
    const installed: WorkflowRecord = {
      ...source,
      id: newId,
      name: template.name,
      status: "draft",
      updatedAt: new Date().toISOString(),
      version: 1,
    };
    workflowStore.set(newId, installed);
    versionStore.set(newId, [
      { workflowId: newId, version: 1, summary: `Installed from template "${template.name}"`, createdAt: installed.updatedAt },
    ]);
    return delay(installed, 300);
  },

  async listNotifications() {
    return delay(
      Array.from(notificationStore.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    );
  },

  async markNotificationRead(id) {
    const notification = notificationStore.get(id);
    if (notification) notificationStore.set(id, { ...notification, read: true });
    return delay(undefined, 80);
  },

  async sendAssistantMessage(message) {
    const trimmed = message.trim();
    const lower = trimmed.toLowerCase();
    if (/workflow|automat|build/.test(lower)) {
      const result = classifyPrompt(trimmed);
      const id = `wf-generated-${Date.now()}`;
      const workflow: WorkflowRecord = {
        id,
        name: result.name,
        description: result.description,
        status: "draft",
        folder: result.folder,
        owner: "Crazydou AI",
        updatedAt: new Date().toISOString(),
        nodeCount: result.graph.nodes.length,
        version: 1,
        nodes: result.graph.nodes,
        edges: result.graph.edges,
      };
      workflowStore.set(id, workflow);
      versionStore.set(id, [{ workflowId: id, version: 1, summary: "Generated by Crazydou AI", createdAt: workflow.updatedAt }]);
      return delay({ reply: result.summary, workflowId: id }, 500);
    }
    return delay(
      { reply: `Here's what I'd suggest: break "${trimmed}" into a trigger, a processing step, and an approval or delivery step — then I can generate it as a workflow if you say "build" it.` },
      500,
    );
  },

  async composeFlow(prompt) {
    const result = classifyPrompt(prompt);
    const id = `wf-generated-${Date.now()}`;
    const workflow: WorkflowRecord = {
      id,
      name: result.name,
      description: result.description,
      status: "draft",
      folder: result.folder,
      owner: "Crazydou AI",
      updatedAt: new Date().toISOString(),
      nodeCount: result.graph.nodes.length,
      version: 1,
      nodes: result.graph.nodes,
      edges: result.graph.edges,
    };
    workflowStore.set(id, workflow);
    return delay({ workflowId: id, summary: result.summary }, 400);
  },

  async getMarketingWorkspace() {
    return delay(MARKETING_WORKSPACE);
  },
};

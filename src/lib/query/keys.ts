export const queryKeys = {
  nodeDefinitions: ["node-definitions"] as const,
  workflows: ["workflows"] as const,
  workflow: (id: string) => ["workflows", id] as const,
  agents: ["agents"] as const,
  models: ["models"] as const,
  connectors: ["connectors"] as const,
  connections: ["connections"] as const,
  runs: ["runs"] as const,
  run: (id: string) => ["runs", id] as const,
};

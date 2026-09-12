import type { EnvironmentRecord } from "@/types";

export const ENVIRONMENTS: EnvironmentRecord[] = [
  {
    id: "env-development",
    tier: "development",
    label: "Development",
    variables: [
      { key: "OPENAI_API_KEY", value: "sk-dev-••••••••1234", secret: true },
      { key: "SLACK_WEBHOOK_URL", value: "https://hooks.slack.com/services/dev/xxx", secret: false },
      { key: "BASE_URL", value: "https://dev.crazydou.app", secret: false },
    ],
  },
  {
    id: "env-testing",
    tier: "testing",
    label: "Testing",
    variables: [
      { key: "OPENAI_API_KEY", value: "sk-test-••••••••5678", secret: true },
      { key: "BASE_URL", value: "https://staging.crazydou.app", secret: false },
    ],
  },
  {
    id: "env-production",
    tier: "production",
    label: "Production",
    variables: [
      { key: "OPENAI_API_KEY", value: "sk-prod-••••••••9012", secret: true },
      { key: "ANTHROPIC_API_KEY", value: "sk-ant-••••••••3456", secret: true },
      { key: "SLACK_WEBHOOK_URL", value: "https://hooks.slack.com/services/prod/xxx", secret: false },
      { key: "BASE_URL", value: "https://crazydou.app", secret: false },
    ],
  },
];

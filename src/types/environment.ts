export type EnvironmentTier = "development" | "testing" | "production";

export interface EnvironmentVariable {
  key: string;
  value: string;
  secret: boolean;
}

export interface EnvironmentRecord {
  id: string;
  tier: EnvironmentTier;
  label: string;
  variables: EnvironmentVariable[];
}

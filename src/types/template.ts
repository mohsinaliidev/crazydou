export type TemplateCategory =
  | "marketing"
  | "seo"
  | "sales"
  | "support"
  | "development"
  | "ecommerce"
  | "operations";

export interface TemplateRecord {
  id: string;
  workflowId: string;
  name: string;
  description: string;
  category: TemplateCategory;
  requiredApps: string[];
  usageCount: number;
  rating: number;
}

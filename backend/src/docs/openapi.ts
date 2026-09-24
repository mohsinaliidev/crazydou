export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Crazydou API",
    version: "0.4.0",
    description: "Phase 4 full-stack SaaS backend foundation for Crazydou.",
  },
  servers: [{ url: "/api/v1" }],
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      ApiError: {
        type: "object",
        properties: {
          error: {
            type: "object",
            properties: {
              code: { type: "string" },
              message: { type: "string" },
              details: {},
            },
          },
        },
      },
    },
  },
  paths: {
    "/health": { get: { security: [], responses: { "200": { description: "Service health" } } } },
    "/auth/register": { post: { security: [], responses: { "201": { description: "Registered user and organization" }, "409": { description: "Email exists" } } } },
    "/auth/login": { post: { security: [], responses: { "200": { description: "JWT access and refresh tokens" }, "401": { description: "Invalid credentials" } } } },
    "/auth/refresh": { post: { security: [], responses: { "200": { description: "Rotated token pair" } } } },
    "/auth/logout": { post: { responses: { "204": { description: "Refresh token revoked" } } } },
    "/dashboard": { get: { responses: { "200": { description: "Dashboard aggregate" } } } },
    "/workflows": { get: { responses: { "200": { description: "Workflow list" } } }, post: { responses: { "201": { description: "Workflow created" } } } },
    "/workflows/{id}": { get: { responses: { "200": { description: "Workflow detail" }, "404": { description: "Not found" } } }, put: { responses: { "200": { description: "Workflow saved" } } }, delete: { responses: { "204": { description: "Workflow deleted" } } } },
    "/workflows/{id}/run": { post: { responses: { "202": { description: "Workflow execution queued" } } } },
    "/runs": { get: { responses: { "200": { description: "Execution history" } } } },
    "/agents": { get: { responses: { "200": { description: "Agent list" } } }, post: { responses: { "201": { description: "Agent created" } } } },
    "/agents/{id}/execute": { post: { responses: { "200": { description: "Agent execution result" } } } },
    "/connections": { get: { responses: { "200": { description: "Safe connection records without secrets" } } } },
    "/social/accounts": { get: { responses: { "200": { description: "Social accounts" } } }, post: { responses: { "201": { description: "Social account connected" } } } },
    "/seo/projects": { get: { responses: { "200": { description: "SEO projects" } } }, post: { responses: { "201": { description: "SEO project created" } } } },
    "/competitors": { get: { responses: { "200": { description: "Competitors" } } } },
    "/ads/campaigns": { get: { responses: { "200": { description: "Ad campaigns" } } } },
    "/content/generate": { post: { responses: { "201": { description: "AI generation request and saved asset" } } } },
    "/calendars": { get: { responses: { "200": { description: "Content calendars" } } } },
    "/files": { post: { responses: { "201": { description: "Uploaded file metadata" } } } },
    "/notifications": { get: { responses: { "200": { description: "Notifications" } } } },
    "/billing/subscription": { get: { responses: { "200": { description: "Subscription state" } } } },
    "/admin/overview": { get: { responses: { "200": { description: "Admin system overview" }, "403": { description: "Admin role required" } } } },
  },
};

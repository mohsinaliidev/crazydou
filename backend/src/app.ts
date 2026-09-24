import express from "express";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { apiRateLimit, corsMiddleware, helmetMiddleware } from "./middleware/security.js";
import { errorHandler } from "./common/errors.js";
import { requireAuth } from "./guards/auth.guard.js";
import { openApiDocument } from "./docs/openapi.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";
import { workflowsRouter } from "./modules/workflows/workflows.routes.js";
import { runsRouter } from "./modules/runs/runs.routes.js";
import { agentsRouter } from "./modules/agents/agents.routes.js";
import { catalogRouter } from "./modules/catalog/catalog.routes.js";
import { connectionsRouter } from "./modules/connections/connections.routes.js";
import { credentialsRouter } from "./modules/connections/credentials.routes.js";
import { teamRouter } from "./modules/team/team.routes.js";
import { notificationsRouter } from "./modules/notifications/notifications.routes.js";
import { environmentsRouter } from "./modules/environments/environments.routes.js";
import { templatesRouter } from "./modules/templates/templates.routes.js";
import { marketingRouter } from "./modules/marketing/marketing.routes.js";
import { contentRouter } from "./modules/content/content.routes.js";
import { filesRouter } from "./modules/files/files.routes.js";
import {
  adsRouter,
  analyticsRouter,
  billingRouter,
  calendarsRouter,
  competitorsRouter,
  seoRouter,
  settingsRouter,
  socialRouter,
} from "./modules/domain/domain.routes.js";
import { adminRouter } from "./modules/admin/admin.routes.js";

export function createApp() {
  const app = express();

  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(apiRateLimit);
  app.use(express.json({ limit: "2mb" }));
  app.use(cookieParser());
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.use("/api/openapi.json", (_req, res) => res.json(openApiDocument));

  const api = express.Router();
  api.use("/health", healthRouter);
  api.use("/auth", authRouter);
  api.use("/catalog", catalogRouter);
  api.use(requireAuth);
  api.use("/dashboard", dashboardRouter);
  api.use("/workflows", workflowsRouter);
  api.use("/runs", runsRouter);
  api.use("/agents", agentsRouter);
  api.use("/connections", connectionsRouter);
  api.use("/credentials", credentialsRouter);
  api.use("/team", teamRouter);
  api.use("/notifications", notificationsRouter);
  api.use("/environments", environmentsRouter);
  api.use("/templates", templatesRouter);
  api.use("/marketing", marketingRouter);
  api.use("/social", socialRouter);
  api.use("/seo", seoRouter);
  api.use("/competitors", competitorsRouter);
  api.use("/ads", adsRouter);
  api.use("/content", contentRouter);
  api.use("/analytics", analyticsRouter);
  api.use("/files", filesRouter);
  api.use("/calendars", calendarsRouter);
  api.use("/billing", billingRouter);
  api.use("/settings", settingsRouter);
  api.use("/admin", adminRouter);

  app.use(env.API_PREFIX, api);
  app.use(errorHandler);

  return app;
}

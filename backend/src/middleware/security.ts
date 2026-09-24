import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

export const corsMiddleware = cors({
  origin: env.FRONTEND_ORIGIN.split(",").map((origin) => origin.trim()),
  credentials: true,
});

export const helmetMiddleware = helmet();

export const apiRateLimit = rateLimit({
  windowMs: 60_000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

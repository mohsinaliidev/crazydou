import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { unauthorized } from "../common/errors.js";
import type { AuthContext } from "../common/request.js";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : undefined;
  if (!token) return next(unauthorized());

  try {
    req.auth = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthContext;
    return next();
  } catch {
    return next(unauthorized());
  }
}

import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "@prisma/client";
import { forbidden, unauthorized } from "../common/errors.js";

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) return next(unauthorized());
    if (!roles.includes(req.auth.role)) return next(forbidden());
    return next();
  };
}

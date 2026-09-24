import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code = "API_ERROR",
    public details?: unknown,
  ) {
    super(message);
  }
}

export const notFound = (resource = "Resource") => new ApiError(404, `${resource} not found`, "NOT_FOUND");
export const forbidden = () => new ApiError(403, "You do not have permission to perform this action", "FORBIDDEN");
export const unauthorized = () => new ApiError(401, "Authentication required", "UNAUTHORIZED");

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(422).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: error.flatten(),
      },
    });
    return;
  }

  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  console.error(error);
  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Something went wrong. Please try again.",
    },
  });
};

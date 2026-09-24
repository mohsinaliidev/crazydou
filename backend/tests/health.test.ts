import request from "supertest";
import { describe, expect, it, vi } from "vitest";

vi.mock("../src/database/prisma.js", () => ({
  prisma: { $queryRaw: vi.fn(async () => [{ "?column?": 1 }]) },
  disconnectPrisma: vi.fn(),
}));

const { createApp } = await import("../src/app.js");

describe("health", () => {
  it("returns service health", async () => {
    const response = await request(createApp()).get("/api/v1/health").expect(200);
    expect(response.body.ok).toBe(true);
  });
});

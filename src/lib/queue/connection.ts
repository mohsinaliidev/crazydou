import IORedis from "ioredis";

declare global {
  var redisGlobal: IORedis | undefined;
}

export const redisConnection =
  globalThis.redisGlobal ??
  new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    maxRetriesPerRequest: null,
    lazyConnect: true,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.redisGlobal = redisConnection;
}

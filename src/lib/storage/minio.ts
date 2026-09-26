import { Client } from "minio";
import { randomUUID } from "node:crypto";

const BUCKET = process.env.S3_BUCKET ?? "crazydou-media";

let client: Client | undefined;
let bucketReady: Promise<void> | undefined;

function getClient(): Client {
  if (!client) {
    const endpoint = new URL(process.env.S3_ENDPOINT ?? "http://localhost:9000");
    client = new Client({
      endPoint: endpoint.hostname,
      port: endpoint.port ? Number(endpoint.port) : endpoint.protocol === "https:" ? 443 : 80,
      useSSL: endpoint.protocol === "https:",
      accessKey: process.env.S3_ACCESS_KEY ?? "crazydou",
      secretKey: process.env.S3_SECRET_KEY ?? "",
    });
  }
  return client;
}

async function ensureBucket(): Promise<void> {
  if (!bucketReady) {
    bucketReady = (async () => {
      const c = getClient();
      const exists = await c.bucketExists(BUCKET).catch(() => false);
      if (!exists) {
        await c.makeBucket(BUCKET);
      }
      // Generated media (captions' images/voice-overs) needs to be publicly
      // fetchable — social platforms and browsers both need a plain URL,
      // and we don't have a signed-URL layer for this yet.
      const policy = {
        Version: "2012-10-17",
        Statement: [
          {
            Effect: "Allow",
            Principal: { AWS: ["*"] },
            Action: ["s3:GetObject"],
            Resource: [`arn:aws:s3:::${BUCKET}/*`],
          },
        ],
      };
      await c.setBucketPolicy(BUCKET, JSON.stringify(policy));
    })();
  }
  return bucketReady;
}

function parseDataUri(dataUri: string): { contentType: string; buffer: Buffer } | null {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUri);
  if (!match) return null;
  return { contentType: match[1], buffer: Buffer.from(match[2], "base64") };
}

/**
 * Uploads a data: URI to MinIO and returns a stable, publicly-fetchable
 * URL. Non-data-URI inputs (e.g. the mock provider's placehold.co URLs)
 * pass through unchanged — nothing to persist.
 */
export async function persistDataUri(dataUri: string, keyPrefix: string): Promise<string> {
  const parsed = parseDataUri(dataUri);
  if (!parsed) return dataUri;

  await ensureBucket();
  const ext = parsed.contentType.split("/")[1] ?? "bin";
  const key = `${keyPrefix}/${randomUUID()}.${ext}`;

  await getClient().putObject(BUCKET, key, parsed.buffer, parsed.buffer.length, {
    "Content-Type": parsed.contentType,
  });

  const publicEndpoint = process.env.S3_PUBLIC_URL ?? process.env.S3_ENDPOINT ?? "http://localhost:9000";
  return `${publicEndpoint.replace(/\/$/, "")}/${BUCKET}/${key}`;
}

// ---------------------------------------------------------------------------
// Private bucket — user-uploaded chat files. Unlike the media bucket above
// (public-read so social platforms can fetch generated posts), nothing here
// is ever publicly readable: files are only served through authenticated
// route handlers that check ownership.
// ---------------------------------------------------------------------------

const PRIVATE_BUCKET = process.env.S3_PRIVATE_BUCKET ?? "crazydou-private";
let privateBucketReady: Promise<void> | undefined;

async function ensurePrivateBucket(): Promise<void> {
  if (!privateBucketReady) {
    privateBucketReady = (async () => {
      const c = getClient();
      const exists = await c.bucketExists(PRIVATE_BUCKET).catch(() => false);
      if (!exists) await c.makeBucket(PRIVATE_BUCKET);
    })();
  }
  return privateBucketReady;
}

export async function putPrivateObject(key: string, buffer: Buffer, contentType: string): Promise<void> {
  await ensurePrivateBucket();
  await getClient().putObject(PRIVATE_BUCKET, key, buffer, buffer.length, { "Content-Type": contentType });
}

export async function getPrivateObjectBuffer(key: string): Promise<Buffer> {
  await ensurePrivateBucket();
  const stream = await getClient().getObject(PRIVATE_BUCKET, key);
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

export async function removePrivateObject(key: string): Promise<void> {
  await ensurePrivateBucket();
  await getClient().removeObject(PRIVATE_BUCKET, key).catch(() => undefined);
}

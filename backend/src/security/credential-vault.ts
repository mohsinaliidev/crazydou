import crypto from "node:crypto";
import { prisma } from "../database/prisma.js";
import { env } from "../config/env.js";

function key() {
  return crypto.createHash("sha256").update(env.CREDENTIAL_ENCRYPTION_KEY).digest();
}

function encrypt(payload: Record<string, unknown>) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ciphertext]).toString("base64");
}

function decrypt(encryptedData: string) {
  const buffer = Buffer.from(encryptedData, "base64");
  const iv = buffer.subarray(0, 12);
  const tag = buffer.subarray(12, 28);
  const ciphertext = buffer.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
  return JSON.parse(plaintext) as Record<string, unknown>;
}

export const credentialVault = {
  async store(input: {
    organizationId: string;
    provider: string;
    label: string;
    secret: Record<string, unknown>;
  }) {
    const credential = await prisma.credential.create({
      data: {
        organizationId: input.organizationId,
        provider: input.provider,
        label: input.label,
        encryptedData: encrypt(input.secret),
      },
      select: { id: true, provider: true, label: true, createdAt: true, updatedAt: true },
    });
    return credential;
  },

  async resolve(credentialId: string, organizationId: string) {
    const credential = await prisma.credential.findFirst({
      where: { id: credentialId, organizationId },
    });
    if (!credential) return null;
    return decrypt(credential.encryptedData);
  },
};

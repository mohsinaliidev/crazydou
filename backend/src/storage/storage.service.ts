import fs from "node:fs/promises";
import path from "node:path";
import { env } from "../config/env.js";

export interface StoredFile {
  storageKey: string;
  url: string;
}

export interface StorageService {
  put(file: Express.Multer.File): Promise<StoredFile>;
  delete(storageKey: string): Promise<void>;
}

export class LocalStorageService implements StorageService {
  async put(file: Express.Multer.File): Promise<StoredFile> {
    await fs.mkdir(env.LOCAL_STORAGE_DIR, { recursive: true });
    const storageKey = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const destination = path.join(env.LOCAL_STORAGE_DIR, storageKey);
    await fs.writeFile(destination, file.buffer);
    return { storageKey, url: `/storage/${storageKey}` };
  }

  async delete(storageKey: string): Promise<void> {
    await fs.rm(path.join(env.LOCAL_STORAGE_DIR, storageKey), { force: true });
  }
}

export const storageService: StorageService = new LocalStorageService();

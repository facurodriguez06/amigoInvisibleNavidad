import { LocalFileSecretSantaRepository } from "./local-repository";
import { NeonSecretSantaRepository } from "./neon-repository";
import type { SecretSantaRepository } from "./repository";

export type StorageMode = "neon" | "local";

let cachedRepo: SecretSantaRepository | null = null;
let cachedMode: StorageMode | null = null;

export function getStorageMode(): StorageMode {
  if (cachedMode) return cachedMode;
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());
  if (hasDatabaseUrl) {
    cachedMode = "neon";
    return cachedMode;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "DATABASE_URL is required in production. Configure your Neon PostgreSQL connection string."
    );
  }
  cachedMode = "local";
  return cachedMode;
}

export function getRepository(): SecretSantaRepository {
  if (cachedRepo) return cachedRepo;

  const mode = getStorageMode();
  if (mode === "neon") {
    cachedRepo = new NeonSecretSantaRepository(process.env.DATABASE_URL!.trim());
  } else {
    cachedRepo = new LocalFileSecretSantaRepository();
  }
  return cachedRepo;
}

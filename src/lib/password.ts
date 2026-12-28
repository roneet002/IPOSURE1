/**
 * Password hashing: Argon2id (OWASP current recommendation) via hash-wasm —
 * pure WebAssembly, so no native build toolchain and no paid service needed.
 *
 * Migration path: existing rows hold bcrypt hashes ($2a$/$2b$). verifyPassword
 * accepts both; the login route re-hashes to Argon2id on successful login
 * (transparent upgrade), so old passwords keep working.
 */

import { argon2id, argon2Verify } from "hash-wasm";
import bcrypt from "bcryptjs";
import crypto from "crypto";

// OWASP-suggested Argon2id parameters (19 MiB, 2 iterations, parallelism 1)
const ARGON_PARAMS = {
  memorySize: 19 * 1024, // KiB
  iterations: 2,
  parallelism: 1,
  hashLength: 32,
  outputType: "encoded" as const,
};

function randomSalt(): Uint8Array {
  return new Uint8Array(crypto.getRandomValues(new Uint8Array(16)));
}

export async function hashPassword(plain: string): Promise<string> {
  return argon2id({ password: plain, salt: randomSalt(), ...ARGON_PARAMS });
}

export function isArgon2(hash: string): boolean {
  return hash.startsWith("$argon2");
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  try {
    if (isArgon2(hash)) return (await argon2Verify({ password: plain, hash })) === true;
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}

/** True when the stored hash is legacy bcrypt and should be upgraded. */
export function needsUpgrade(hash: string): boolean {
  return !isArgon2(hash);
}

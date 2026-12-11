import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LEN = 64;

export function hashPassword(plainText) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(String(plainText), salt, KEY_LEN).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(plainText, storedHash) {
  if (!storedHash) return false;
  if (!storedHash.startsWith("scrypt:")) {
    return String(plainText) === storedHash;
  }
  const parts = storedHash.split(":");
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  const expectedBuf = Buffer.from(hashHex, "hex");
  const actualBuf = scryptSync(String(plainText), salt, expectedBuf.length);
  return timingSafeEqual(expectedBuf, actualBuf);
}

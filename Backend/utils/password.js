import crypto from "crypto";

// Existing EMS password hashing mechanism (SHA-256 hex digest).
export function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Constant-time comparison against the stored SHA-256 hash.
export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string" || storedHash.length === 0) return false;
  const candidate = Buffer.from(hashPassword(password), "hex");
  const stored = Buffer.from(storedHash, "hex");
  if (candidate.length !== stored.length) return false;
  return crypto.timingSafeEqual(candidate, stored);
}

import crypto from "node:crypto";

const ONE_HOUR_MS = 60 * 60 * 1000;

export function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createResetToken() {
  const token = crypto.randomBytes(32).toString("hex");
  return { token, hash: hashResetToken(token), expires: new Date(Date.now() + ONE_HOUR_MS) };
}
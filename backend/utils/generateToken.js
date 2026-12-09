import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";

const DEFAULT_SECRET_PLACEHOLDER = "change_this_to_a_long_random_secret";

export function generateSecureToken() {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function isJwtSecretConfigured() {
  const secret = process.env.JWT_SECRET;
  return typeof secret === "string" &&
    Buffer.byteLength(secret, "utf8") >= 32 &&
    secret !== DEFAULT_SECRET_PLACEHOLDER;
}

export function signAccessToken(user) {
  if (!isJwtSecretConfigured()) throw new Error("JWT_SECRET is not configured securely");
  return jwt.sign(
    { id: Number(user.id), role: user.role },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
}

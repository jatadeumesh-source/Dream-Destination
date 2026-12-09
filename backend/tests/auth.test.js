import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { hasRoleAccess } from "../constants/roles.js";
import {
  isValidEmail,
  normalizeEmail,
  validatePassword,
} from "../validators/authValidator.js";
import {
  generateSecureToken,
  hashToken,
  isJwtSecretConfigured,
  signAccessToken,
} from "../utils/generateToken.js";

test("email validation normalizes case and rejects malformed addresses", () => {
  assert.equal(normalizeEmail("  TRAVELLER@EXAMPLE.COM "), "traveller@example.com");
  assert.equal(isValidEmail("Traveller@example.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail(`${"a".repeat(146)}@example.com`), false);
});

test("password validation enforces bcrypt-safe length", () => {
  assert.equal(validatePassword("longEnough9"), null);
  assert.match(validatePassword("short"), /at least 8/);
  assert.match(validatePassword("a".repeat(73)), /72 UTF-8 bytes/);
  assert.match(validatePassword(null), /required/);
});

test("reset tokens are cryptographically random and stored as one-way SHA-256 hashes", () => {
  const first = generateSecureToken();
  const second = generateSecureToken();
  assert.match(first, /^[A-Za-z0-9_-]{40,}$/);
  assert.notEqual(first, second);
  assert.match(hashToken(first), /^[a-f0-9]{64}$/);
  assert.notEqual(hashToken(first), first);
  assert.equal(hashToken(first), hashToken(first));
});

test("access tokens use the configured secret and HS256", () => {
  const oldSecret = process.env.JWT_SECRET;
  const oldExpiry = process.env.JWT_EXPIRES_IN;
  try {
    process.env.JWT_SECRET = randomBytes(48).toString("hex");
    process.env.JWT_EXPIRES_IN = "5m";
    assert.equal(isJwtSecretConfigured(), true);
    const token = signAccessToken({ id: 42, role: "customer" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    assert.equal(decoded.id, 42);
    assert.equal(decoded.role, "customer");
    assert.ok(decoded.exp > decoded.iat);
  } finally {
    if (oldSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = oldSecret;
    if (oldExpiry === undefined) delete process.env.JWT_EXPIRES_IN;
    else process.env.JWT_EXPIRES_IN = oldExpiry;
  }
});

test("role checks allow super admins into admin areas without granting customers admin access", () => {
  assert.equal(hasRoleAccess("customer", ["customer"]), true);
  assert.equal(hasRoleAccess("customer", ["admin"]), false);
  assert.equal(hasRoleAccess("admin", ["admin"]), true);
  assert.equal(hasRoleAccess("super_admin", ["admin"]), true);
  assert.equal(hasRoleAccess("admin", ["super_admin"]), false);
  assert.equal(hasRoleAccess("super_admin", ["super_admin"]), true);
});

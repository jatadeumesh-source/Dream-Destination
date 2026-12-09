import test from "node:test";
import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { createProfileHandlers } from "../controllers/profileController.js";
import profileRouter from "../routes/profileRoutes.js";
import {
  getVerifiedImageExtension,
  removeManagedProfileImage,
  storeProfileImage,
} from "../middleware/uploadMiddleware.js";
import {
  parseResourceId,
  validateAddress,
  validatePreferences,
  validateProfileUpdate,
} from "../validators/userValidator.js";

function response() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

function fakeDatabase(execute) {
  const db = { execute };
  db.getConnection = async () => ({
    beginTransaction: async () => {},
    commit: async () => {},
    rollback: async () => {},
    release: () => {},
    execute,
  });
  return db;
}

const req = (overrides = {}) => ({ user: { id: 17, role: "customer" }, body: {}, params: {}, ...overrides });

test("all profile routes are behind protect and the requested nine routes are registered", () => {
  assert.equal(profileRouter.stack[0]?.handle?.name, "protect");
  const routes = profileRouter.stack.filter((layer) => layer.route).map((layer) => ({
    path: layer.route.path,
    method: Object.keys(layer.route.methods).find((method) => layer.route.methods[method]).toUpperCase(),
  }));
  assert.deepEqual(routes, [
    { path: "/", method: "GET" },
    { path: "/", method: "PUT" },
    { path: "/image", method: "POST" },
    { path: "/addresses", method: "GET" },
    { path: "/addresses", method: "POST" },
    { path: "/addresses/:id", method: "PUT" },
    { path: "/addresses/:id", method: "DELETE" },
    { path: "/preferences", method: "GET" },
    { path: "/preferences", method: "PUT" },
  ]);
});

test("profile validators whitelist editable fields and enforce actual schema bounds", () => {
  assert.deepEqual(validateProfileUpdate({ full_name: "  Ada Voyager ", phone: "+1 (212) 555-0100" }).value, {
    full_name: "Ada Voyager", phone: "+12125550100",
  });
  assert.match(validateProfileUpdate({ role: "admin" }).error, /Unsupported field/);
  assert.match(validateAddress({ address_line: "12 Ocean Road", postal_code: "1234567890123456" }).error, /postal_code/);
  assert.deepEqual(validateAddress({ address_line: " 12 Ocean Road " }).value, {
    address_line: "12 Ocean Road", country: "India",
  });
  assert.deepEqual(validatePreferences({ preferred_activities: ["  hiking ", "museum"] }).value.preferred_activities, ["hiking", "museum"]);
  assert.match(validatePreferences({ user_id: 18 }).error, /Unsupported field/);
  assert.equal(parseResourceId("12"), 12);
  assert.equal(parseResourceId("0"), null);
  assert.equal(parseResourceId("1e2"), null);
});

test("GET profile returns only the authenticated user's public profile fields", async () => {
  let query;
  const database = fakeDatabase(async (sql, params) => {
    query = { sql, params };
    return [[{ id: 17, full_name: "Ada", email: "ada@example.com", password_hash: "must-not-leak", role: "customer", email_verified: 1 }]];
  });
  const handlers = createProfileHandlers(database);
  const res = response();
  await handlers.getProfile(req(), res);
  assert.equal(res.statusCode, 200);
  assert.equal(query.params[0], 17);
  assert.equal(/password_hash/i.test(query.sql), false);
  assert.equal(Object.hasOwn(res.body.profile, "password_hash"), false);
  assert.equal(res.body.profile.email_verified, true);
});

test("PUT profile detects an existing phone and refuses role or status changes", async () => {
  let calls = 0;
  const database = fakeDatabase(async (sql, params) => {
    calls += 1;
    assert.match(sql, /REGEXP_REPLACE/);
    assert.deepEqual(params, [17, "+12125550100", "12125550100"]);
    return [[{ id: 28 }]];
  });
  const handlers = createProfileHandlers(database);
  const duplicate = response();
  await handlers.updateProfile(req({ body: { phone: "+1 (212) 555-0100" } }), duplicate);
  assert.equal(duplicate.statusCode, 409);
  assert.equal(calls, 1);

  const forbidden = response();
  await handlers.updateProfile(req({ body: { status: "admin" } }), forbidden);
  assert.equal(forbidden.statusCode, 400);
  assert.equal(calls, 1);
});

test("GET addresses only queries rows owned by the authenticated user", async () => {
  let query;
  const database = fakeDatabase(async (sql, params) => {
    query = { sql, params };
    return [[{ id: 5, address_line: "14 Lake View", user_id: 17 }]];
  });
  const handlers = createProfileHandlers(database);
  const res = response();
  await handlers.getAddresses(req(), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(query.params, [17]);
  assert.match(query.sql, /WHERE user_id = \?/);
  assert.equal(res.body.addresses[0].id, 5);
});

test("address create uses the authenticated owner id", async () => {
  const calls = [];
  const database = fakeDatabase(async (sql, params) => {
    calls.push({ sql, params });
    if (sql.startsWith("INSERT INTO user_addresses")) return [{ insertId: 53 }];
    if (sql.includes("WHERE id = ? AND user_id = ?")) return [[{ id: 53, address_line: "14 Lake View", country: "India", is_default: 1 }]];
    return [{ affectedRows: 1 }];
  });
  const handlers = createProfileHandlers(database);
  const res = response();
  await handlers.createAddress(req({ body: { address_line: "14 Lake View", is_default: true, user_id: 99 } }), res);
  // Extra ownership fields are rejected before any SQL can run.
  assert.equal(res.statusCode, 400);
  assert.equal(calls.length, 0);

  const saved = response();
  await handlers.createAddress(req({ body: { address_line: "14 Lake View", is_default: true } }), saved);
  const insert = calls.find((call) => call.sql.startsWith("INSERT INTO user_addresses"));
  assert.equal(insert.params[0], 17);
  assert.equal(insert.params[1], "14 Lake View");
  assert.equal(saved.statusCode, 201);
});

test("address update and delete are scoped by both address id and owner id", async () => {
  const statements = [];
  const database = fakeDatabase(async (sql, params) => {
    statements.push({ sql, params });
    if (sql.startsWith("SELECT id FROM user_addresses")) return [[]];
    if (sql.startsWith("DELETE FROM user_addresses")) return [{ affectedRows: 0 }];
    return [[]];
  });
  const handlers = createProfileHandlers(database);
  const update = response();
  await handlers.updateAddress(req({ params: { id: "91" }, body: { city: "Jaipur" } }), update);
  assert.equal(update.statusCode, 404);
  assert.deepEqual(statements[0].params, [91, 17]);
  assert.equal(statements.some((call) => call.sql.startsWith("UPDATE user_addresses SET city")), false);

  const remove = response();
  await handlers.deleteAddress(req({ params: { id: "91" } }), remove);
  assert.equal(remove.statusCode, 404);
  assert.deepEqual(statements[1].params, [91, 17]);
  const invalidId = response();
  await handlers.deleteAddress(req({ params: { id: "../../1" } }), invalidId);
  assert.equal(invalidId.statusCode, 400);
});

test("GET preferences is scoped to the authenticated user's row", async () => {
  let query;
  const database = fakeDatabase(async (sql, params) => {
    query = { sql, params };
    return [[{ id: 4, user_id: 17, preferred_activities: '["hiking"]' }]];
  });
  const handlers = createProfileHandlers(database);
  const res = response();
  await handlers.getPreferences(req(), res);
  assert.deepEqual(query.params, [17]);
  assert.deepEqual(res.body.preferences.preferred_activities, ["hiking"]);
  assert.equal(res.body.preferences.user_id, 17);
});

test("preferences are user-scoped and cannot accept another user id", async () => {
  let savedParameters;
  const database = fakeDatabase(async (sql, params) => {
    if (sql.startsWith("SELECT id, user_id")) return [[{ id: 5, user_id: 17, preferred_activities: '["hiking"]' }]];
    if (sql.startsWith("SELECT preferred_travel_type")) return [[]];
    if (sql.startsWith("INSERT INTO user_preferences")) { savedParameters = params; return [{ affectedRows: 1 }]; }
    return [[]];
  });
  const handlers = createProfileHandlers(database);
  const res = response();
  await handlers.updatePreferences(req({ body: { preferred_budget: "Mid-range", preferred_activities: ["hiking"] } }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(savedParameters[0], 17);
  assert.equal(savedParameters[1], null);
  assert.equal(savedParameters[4], '["hiking"]');
  assert.deepEqual(res.body.preferences.preferred_activities, ["hiking"]);

  const forbidden = response();
  await handlers.updatePreferences(req({ body: { user_id: 29, preferred_budget: "Luxury" } }), forbidden);
  assert.equal(forbidden.statusCode, 400);
});

test("image upload checks file signatures and safely replaces only managed files", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "dream-destination-profile-"));
  try {
    const png = { mimetype: "image/png", buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) };
    assert.equal(getVerifiedImageExtension(png), ".png");
    assert.equal(getVerifiedImageExtension({ ...png, mimetype: "image/jpeg" }), null);
    const stored = await storeProfileImage(png, directory);
    assert.match(stored.filename, /^[0-9a-f-]{36}\.png$/i);
    assert.equal(await removeManagedProfileImage("/uploads/profile-images/../../outside.png", directory), false);
    assert.equal(await removeManagedProfileImage(stored.publicPath, directory), true);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("profile image endpoint stores the generated path and removes the previous managed file", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "dream-destination-profile-endpoint-"));
  try {
    const oldName = `${randomUUID()}.png`;
    const oldPath = `/uploads/profile-images/${oldName}`;
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, oldName), Buffer.from("old image"));
    const database = fakeDatabase(async (sql) => {
      if (sql.startsWith("SELECT profile_image")) return [[{ profile_image: oldPath }]];
      return [{ affectedRows: 1 }];
    });
    const handlers = createProfileHandlers(database, { uploadDirectory: directory });
    const res = response();
    await handlers.uploadProfileImage(req({ file: {
      mimetype: "image/png",
      buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    } }), res);
    assert.equal(res.statusCode, 200);
    assert.match(res.body.profile_image, /^\/uploads\/profile-images\/[0-9a-f-]{36}\.png$/i);
    await assert.rejects(access(path.join(directory, oldName)));
    await access(path.join(directory, res.body.profile_image.split("/").at(-1)));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

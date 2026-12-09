import test from "node:test";
import assert from "node:assert/strict";
import { createWishlistController } from "../controllers/wishlistController.js";
import { createWishlistService } from "../services/wishlistService.js";
import { protect } from "../middleware/authMiddleware.js";
import wishlistRouter from "../routes/wishlistRoutes.js";
import { parseWishlistId, validateWishlistCheck, validateWishlistItem } from "../validators/wishlistValidator.js";

function response() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

function request({ user = { id: 1 }, body = {}, query = {}, params = {} } = {}) {
  return { user, body, query, params };
}

async function invoke(handler, overrides) {
  const res = response();
  await handler(request(overrides), res);
  return res;
}

class MemoryWishlistDatabase {
  constructor() {
    this.users = new Set([1, 2]);
    this.destinations = new Map([
      ["10", { id: 10, status: "active", name: "Kyoto", slug: "kyoto" }],
      ["11", { id: 11, status: "active", name: "Lisbon", slug: "lisbon" }],
      ["12", { id: 12, status: "inactive", name: "Hidden", slug: "hidden" }],
    ]);
    this.packages = new Map([
      ["20", { id: 20, status: "active", name: "Coastal Week", slug: "coastal-week", duration_days: 7 }],
      ["21", { id: 21, status: "inactive", name: "Retired Tour", slug: "retired-tour" }],
    ]);
    this.items = [];
    this.nextId = 100;
    this.lockTails = new Map();
  }

  async acquireUserLock(userId) {
    const key = String(userId);
    const previous = this.lockTails.get(key) || Promise.resolve();
    let unlock;
    const gate = new Promise((resolve) => { unlock = resolve; });
    const tail = previous.then(() => gate);
    this.lockTails.set(key, tail);
    await previous;
    return () => {
      unlock();
      if (this.lockTails.get(key) === tail) this.lockTails.delete(key);
    };
  }

  async getConnection() {
    const connection = {
      releaseLock: null,
      async beginTransaction() {},
      async commit() { this.releaseLock?.(); this.releaseLock = null; },
      async rollback() { this.releaseLock?.(); this.releaseLock = null; },
      release() { this.releaseLock?.(); this.releaseLock = null; },
      execute: (sql, params) => this.execute(sql, params, connection),
    };
    return connection;
  }

  async execute(sql, params, connection = null) {
    const compact = sql.replace(/\s+/g, " ").trim();
    if (compact.includes("FROM users WHERE id = ? AND status = 'active'") && compact.includes("FOR UPDATE")) {
      connection.releaseLock = await this.acquireUserLock(params[0]);
      return [this.users.has(Number(params[0])) ? [{ id: Number(params[0]) }] : []];
    }
    if (compact.startsWith("SELECT id FROM destinations")) {
      const item = this.destinations.get(String(params[0]));
      return [item?.status === "active" ? [{ id: item.id }] : []];
    }
    if (compact.startsWith("SELECT id FROM packages")) {
      const item = this.packages.get(String(params[0]));
      return [item?.status === "active" ? [{ id: item.id }] : []];
    }
    if (compact.startsWith("SELECT id FROM wishlist_items WHERE user_id")) {
      const [userId, itemId] = params;
      const isDestination = compact.includes("destination_id = ?");
      const found = this.items.find((item) => item.user_id === Number(userId) &&
        String(isDestination ? item.destination_id : item.package_id) === String(itemId));
      return [found ? [{ id: found.id }] : []];
    }
    if (compact.startsWith("INSERT INTO wishlist_items")) {
      const [userId, destinationId, packageId] = params;
      const item = { id: this.nextId++, user_id: Number(userId), destination_id: destinationId == null ? null : Number(destinationId), package_id: packageId == null ? null : Number(packageId), created_at: new Date("2026-01-01T00:00:00Z") };
      this.items.push(item);
      return [{ insertId: item.id }];
    }
    if (compact.startsWith("SELECT id, destination_id, package_id, created_at FROM wishlist_items")) {
      const [id, userId] = params;
      return [this.items.filter((item) => item.id === Number(id) && item.user_id === Number(userId))];
    }
    if (compact.includes("FROM wishlist_items AS wi")) {
      const [userId] = params;
      const rows = this.items.filter((item) => item.user_id === Number(userId)).map((item) => ({
        id: item.id,
        destination_id: item.destination_id,
        package_id: item.package_id,
        created_at: item.created_at,
        destination_name: this.destinations.get(String(item.destination_id))?.name || null,
        destination_slug: this.destinations.get(String(item.destination_id))?.slug || null,
        package_name: this.packages.get(String(item.package_id))?.name || null,
        package_slug: this.packages.get(String(item.package_id))?.slug || null,
        duration_days: this.packages.get(String(item.package_id))?.duration_days || null,
      }));
      return [rows];
    }
    if (compact.startsWith("DELETE FROM wishlist_items")) {
      const [id, userId] = params;
      const index = this.items.findIndex((item) => item.id === Number(id) && item.user_id === Number(userId));
      if (index < 0) return [{ affectedRows: 0 }];
      this.items.splice(index, 1);
      return [{ affectedRows: 1 }];
    }
    throw new Error(`Unexpected fake SQL: ${compact}`);
  }
}

test("all wishlist routes are registered behind the existing protect middleware", () => {
  assert.equal(wishlistRouter.stack[0]?.handle, protect);
  const routes = wishlistRouter.stack.filter((layer) => layer.route).map((layer) => ({
    path: layer.route.path,
    method: Object.keys(layer.route.methods).find((method) => layer.route.methods[method]).toUpperCase(),
  }));
  assert.deepEqual(routes, [
    { path: "/", method: "POST" },
    { path: "/check", method: "GET" },
    { path: "/", method: "GET" },
    { path: "/:id", method: "DELETE" },
  ]);
});

test("protect rejects requests without a bearer token", async () => {
  const req = { headers: {} };
  const res = response();
  let nextCalled = false;
  await protect(req, res, () => { nextCalled = true; });
  assert.equal(res.statusCode, 401);
  assert.equal(nextCalled, false);
});

test("wishlist validators require exactly one supported item and safe positive IDs", () => {
  assert.deepEqual(validateWishlistItem({ destination_id: "10" }).value, { itemType: "destination", itemId: "10" });
  assert.deepEqual(validateWishlistItem({ package_id: 20 }).value, { itemType: "package", itemId: "20" });
  assert.match(validateWishlistItem({ destination_id: 1, package_id: 2 }).error, /exactly one/);
  assert.match(validateWishlistItem({ destination_id: 1, user_id: 4 }).error, /Unsupported field/);
  assert.equal(validateWishlistItem({ destination_id: "1.5" }).value, undefined);
  assert.deepEqual(validateWishlistCheck({ destination_id: "11" }).value, { itemType: "destination", itemId: "11" });
  assert.match(validateWishlistCheck({ package_id: "20", user_id: "4" }).error, /exactly one/);
  assert.equal(parseWishlistId("18446744073709551616"), null);
});

test("POST adds active destinations and packages, scopes user id, and maps duplicates safely", async () => {
  const database = new MemoryWishlistDatabase();
  const service = createWishlistService(database);
  const controller = createWishlistController(service);

  const destination = await invoke(controller.add, { user: { id: 1 }, body: { destination_id: 10 } });
  assert.equal(destination.statusCode, 201);
  assert.equal(database.items[0].user_id, 1);
  assert.equal(database.items[0].destination_id, 10);
  assert.equal(database.items[0].package_id, null);

  const packageItem = await invoke(controller.add, { user: { id: 1 }, body: { package_id: "20" } });
  assert.equal(packageItem.statusCode, 201);
  assert.equal(database.items[1].package_id, 20);
  assert.equal(database.items[1].destination_id, null);

  const duplicate = await invoke(controller.add, { user: { id: 1 }, body: { destination_id: 10 } });
  assert.equal(duplicate.statusCode, 409);
  assert.equal(database.items.length, 2);

  const inactive = await invoke(controller.add, { user: { id: 1 }, body: { destination_id: 12 } });
  assert.equal(inactive.statusCode, 404);
  const invalid = await invoke(controller.add, { user: { id: 1 }, body: { destination_id: "nope" } });
  assert.equal(invalid.statusCode, 400);
});

test("concurrent duplicate additions for one user serialize on the user row", async () => {
  const database = new MemoryWishlistDatabase();
  const service = createWishlistService(database);
  const results = await Promise.all([
    service.addItem(1, "destination", "10"),
    service.addItem(1, "destination", "10"),
  ]);
  assert.deepEqual(results.map((result) => result.status).sort(), ["created", "duplicate"]);
  assert.equal(database.items.length, 1);
});

test("GET returns only the current user's wishlist and handles an empty wishlist", async () => {
  const database = new MemoryWishlistDatabase();
  const service = createWishlistService(database);
  const controller = createWishlistController(service);
  await service.addItem(1, "destination", "10");
  await service.addItem(2, "package", "20");

  const own = await invoke(controller.list, { user: { id: 1 } });
  assert.equal(own.statusCode, 200);
  assert.equal(own.body.count, 1);
  assert.equal(own.body.items[0].destination.name, "Kyoto");
  assert.equal(own.body.items[0].package, null);

  const empty = await invoke(controller.list, { user: { id: 3 } });
  assert.equal(empty.statusCode, 200);
  assert.deepEqual(empty.body.items, []);
  assert.equal(empty.body.count, 0);
});

test("DELETE permits an owned item and hides another user's item", async () => {
  const database = new MemoryWishlistDatabase();
  const service = createWishlistService(database);
  const controller = createWishlistController(service);
  const own = await service.addItem(1, "destination", "11");
  const other = await service.addItem(2, "package", "20");

  const denied = await invoke(controller.remove, { user: { id: 1 }, params: { id: String(other.item.id) } });
  assert.equal(denied.statusCode, 404);
  assert.equal(database.items.length, 2);
  const removed = await invoke(controller.remove, { user: { id: 1 }, params: { id: String(own.item.id) } });
  assert.equal(removed.statusCode, 200);
  assert.equal(database.items.length, 1);
  const invalidId = await invoke(controller.remove, { user: { id: 1 }, params: { id: "../../1" } });
  assert.equal(invalidId.statusCode, 400);
});

test("GET check validates active items and reports whether this user saved them", async () => {
  const database = new MemoryWishlistDatabase();
  const service = createWishlistService(database);
  const controller = createWishlistController(service);
  await service.addItem(1, "package", "20");

  const yes = await invoke(controller.check, { user: { id: 1 }, query: { package_id: "20" } });
  assert.equal(yes.statusCode, 200);
  assert.equal(yes.body.wishlisted, true);
  const no = await invoke(controller.check, { user: { id: 2 }, query: { package_id: "20" } });
  assert.equal(no.statusCode, 200);
  assert.equal(no.body.wishlisted, false);
  const missing = await invoke(controller.check, { user: { id: 1 }, query: { destination_id: "999" } });
  assert.equal(missing.statusCode, 404);
  const invalidQuery = await invoke(controller.check, { user: { id: 1 }, query: { destination_id: "10", package_id: "20" } });
  assert.equal(invalidQuery.statusCode, 400);
});

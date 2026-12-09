import test from "node:test";
import assert from "node:assert/strict";
import db from "../config/database.js";

const baseUrl = (process.env.DD_LIVE_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");
const marker = process.env.LIVE_TEST_RUN_MARKER;
const credentials = {
  customerEmail: process.env.LIVE_TEST_CUSTOMER_EMAIL,
  customerPassword: process.env.LIVE_TEST_CUSTOMER_PASSWORD,
  adminEmail: process.env.LIVE_TEST_ADMIN_EMAIL,
  adminPassword: process.env.LIVE_TEST_ADMIN_PASSWORD,
};
const created = { users: [], addresses: [], wishlist: [], itineraries: [], enquiries: [], contacts: [], tickets: [], reviews: [], posts: [], bookings: [], cancellations: [], notifications: [] };
let customerId;
let adminId;
let customerToken;
let adminToken;
let packageId;
let destinationId;
let cleanupIssues = [];

function check(condition, message) { assert.ok(condition, message); }

async function call(method, path, { token, body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "content-type": "application/json" }),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15000),
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* Status-only assertions are intentional. */ }
  return { status: response.status, data };
}

function expectStatus(response, expected, label) {
  check(expected.includes(response.status), `${label}: unexpected HTTP ${response.status}`);
}

function idOf(response, ...paths) {
  for (const path of paths) {
    const value = path.split(".").reduce((part, key) => part?.[key], response.data);
    if (value != null && Number.isSafeInteger(Number(value))) return Number(value);
  }
  throw new Error("Successful response did not include the expected record ID");
}

async function promoteNewAdmin(id, email) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      "UPDATE users SET role='admin' WHERE id=? AND email=? AND role='customer' AND status='active'",
      [id, email],
    );
    if (result.affectedRows !== 1) throw new Error("Guarded promotion did not affect exactly the newly registered account");
    const [rows] = await connection.execute("SELECT id,email,role,status FROM users WHERE id=? AND email=?", [id, email]);
    if (rows.length !== 1 || rows[0].role !== "admin" || rows[0].status !== "active") throw new Error("Promoted test account verification failed");
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function registerAndLogin(email, password, name) {
  const registered = await call("POST", "/api/auth/register", { body: { full_name: name, email, password } });
  expectStatus(registered, [201], "dedicated registration");
  const id = Number(registered.data?.user?.id);
  check(Number.isSafeInteger(id) && id > 0 && registered.data?.user?.role === "customer", "registration must return a new customer ID");
  created.users.push({ id, email });
  const login = await call("POST", "/api/auth/login", { body: { email, password } });
  expectStatus(login, [200], "dedicated login");
  check(typeof login.data?.token === "string" && login.data.token.length > 20, "login must return a bearer token");
  return { id, token: login.data.token };
}

async function scalar(sql, params = []) {
  const [rows] = await db.execute(sql, params);
  return Number(rows[0]?.n || 0);
}

async function removeExact(table, id, ownerId, ownerColumn = "user_id") {
  const allowed = new Set(["user_addresses", "wishlist_items", "travel_enquiries", "support_tickets", "reviews", "community_posts"]);
  if (!allowed.has(table)) throw new Error("Cleanup table is not allowlisted");
  const [found] = await db.execute(`SELECT id FROM ${table} WHERE id=? AND ${ownerColumn}=?`, [id, ownerId]);
  if (!found.length) return;
  const [removed] = await db.execute(`DELETE FROM ${table} WHERE id=? AND ${ownerColumn}=?`, [id, ownerId]);
  if (removed.affectedRows !== 1) throw new Error(`Could not verify exact cleanup for ${table} ID ${id}`);
}

async function cleanup() {
  // Recover only this run's uniquely marked records before cleanup. The user IDs
  // were created in this process, and every data lookup remains scoped to them.
  if (!customerId) {
    const account = created.users.find((item) => item.email === credentials.customerEmail);
    if (account) customerId = account.id;
  }
  if (!adminId) {
    const account = created.users.find((item) => item.email === credentials.adminEmail);
    if (account) adminId = account.id;
  }
  if (customerId) {
    const [addresses] = await db.execute("SELECT id FROM user_addresses WHERE user_id=? AND address_line=?", [customerId, `Test ${marker}`]);
    for (const row of addresses) if (!created.addresses.includes(Number(row.id))) created.addresses.push(Number(row.id));
    const [wishlists] = await db.execute("SELECT id FROM wishlist_items WHERE user_id=?", [customerId]);
    for (const row of wishlists) if (!created.wishlist.includes(Number(row.id))) created.wishlist.push(Number(row.id));
    const [itineraries] = await db.execute("SELECT id FROM trip_itineraries WHERE user_id=?", [customerId]);
    for (const row of itineraries) if (!created.itineraries.includes(Number(row.id))) created.itineraries.push(Number(row.id));
    const [enquiries] = await db.execute("SELECT id FROM travel_enquiries WHERE user_id=? AND message LIKE ?", [customerId, `%${marker}%`]);
    for (const row of enquiries) if (!created.enquiries.includes(Number(row.id))) created.enquiries.push(Number(row.id));
    const [tickets] = await db.execute("SELECT id FROM support_tickets WHERE user_id=? AND subject=?", [customerId, `DD test ticket ${marker}`]);
    for (const row of tickets) if (!created.tickets.includes(Number(row.id))) created.tickets.push(Number(row.id));
    const [reviews] = await db.execute("SELECT id FROM reviews WHERE user_id=? AND title=?", [customerId, `DD test review ${marker}`]);
    for (const row of reviews) if (!created.reviews.includes(Number(row.id))) created.reviews.push(Number(row.id));
    const [posts] = await db.execute("SELECT id FROM community_posts WHERE user_id=? AND title=?", [customerId, `DD test post ${marker}`]);
    for (const row of posts) if (!created.posts.includes(Number(row.id))) created.posts.push(Number(row.id));
    const [bookings] = await db.execute("SELECT DISTINCT b.id,b.booking_code FROM bookings b JOIN booking_travellers bt ON bt.booking_id=b.id WHERE b.user_id=? AND b.booking_status='pending' AND b.payment_status='unpaid' AND bt.full_name IN (?,?)", [customerId, `Traveller ${marker}`, `Updated Traveller ${marker}`]);
    for (const row of bookings) if (!created.bookings.some((item) => item.id === Number(row.id))) created.bookings.push({ id: Number(row.id), code: row.booking_code });
    const [contacts] = await db.execute("SELECT id,subject FROM contact_inquiries WHERE email=? AND subject=?", [credentials.customerEmail, `DD-LIVE-${marker}`]);
    for (const row of contacts) if (!created.contacts.some((item) => item.id === Number(row.id))) created.contacts.push({ id: Number(row.id), subject: row.subject });
  }
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Booking data is removed only after verifying owner, generated booking code marker,
    // unpaid/pending status, and the absence of any payment or unrelated dependent rows.
    for (const booking of created.bookings) {
      const [rows] = await connection.execute(
        "SELECT id,user_id,booking_code,booking_status,payment_status FROM bookings WHERE id=? AND user_id=?",
        [booking.id, customerId],
      );
      if (rows.length) {
        const b = rows[0];
        if (b.booking_code !== booking.code || b.booking_status !== "pending" || b.payment_status !== "unpaid") {
          cleanupIssues.push(`booking:${booking.id} state or ownership changed; left untouched`);
          continue;
        }
        const payments = await scalar("SELECT COUNT(*) AS n FROM payments WHERE booking_id=?", [booking.id]);
        const reviews = await scalar("SELECT COUNT(*) AS n FROM reviews WHERE booking_id=?", [booking.id]);
        const testimonials = await scalar("SELECT COUNT(*) AS n FROM testimonials WHERE booking_id=?", [booking.id]);
        if (payments || reviews || testimonials) {
          cleanupIssues.push(`booking:${booking.id} has dependent payment/review/testimonial rows; left untouched`);
          continue;
        }
        await connection.execute("DELETE FROM cancellation_requests WHERE booking_id=? AND user_id=?", [booking.id, customerId]);
        await connection.execute("DELETE FROM booking_travellers WHERE booking_id=?", [booking.id]);
        const [removed] = await connection.execute("DELETE FROM bookings WHERE id=? AND user_id=? AND booking_code=? AND booking_status='pending' AND payment_status='unpaid'", [booking.id, customerId, booking.code]);
        if (removed.affectedRows !== 1) cleanupIssues.push(`booking:${booking.id} exact deletion was not confirmed`);
      }
    }

    // Contact records are matched by the captured ID, dedicated email, and unique subject marker.
    for (const item of created.contacts) {
      const [rows] = await connection.execute("SELECT id FROM contact_inquiries WHERE id=? AND email=? AND subject=?", [item.id, credentials.customerEmail, item.subject]);
      if (rows.length) {
        const [removed] = await connection.execute("DELETE FROM contact_inquiries WHERE id=? AND email=? AND subject=?", [item.id, credentials.customerEmail, item.subject]);
        if (removed.affectedRows !== 1) cleanupIssues.push(`contact:${item.id} exact deletion was not confirmed`);
      }
    }

    // Owner-scoped records not already removed by their API delete are cleaned by exact IDs.
    for (const id of created.addresses) await removeExact("user_addresses", id, customerId);
    for (const id of created.wishlist) await removeExact("wishlist_items", id, customerId);
    for (const id of created.enquiries) await removeExact("travel_enquiries", id, customerId);
    for (const id of created.tickets) await removeExact("support_tickets", id, customerId);

    for (const id of created.reviews) {
      const votes = await scalar("SELECT COUNT(*) AS n FROM review_votes WHERE review_id=?", [id]);
      if (votes) { cleanupIssues.push(`review:${id} has votes; left untouched`); continue; }
      await removeExact("reviews", id, customerId);
    }

    for (const id of created.posts) {
      const comments = await scalar("SELECT COUNT(*) AS n FROM community_comments WHERE post_id=?", [id]);
      const likes = await scalar("SELECT COUNT(*) AS n FROM community_likes WHERE post_id=?", [id]);
      const media = await scalar("SELECT COUNT(*) AS n FROM community_media WHERE post_id=?", [id]);
      if (comments || likes || media) { cleanupIssues.push(`community post:${id} has dependent rows; left untouched`); continue; }
      await removeExact("community_posts", id, customerId);
    }

    // Itinerary tree: verify each itinerary belongs to this run's customer before deleting children.
    for (const itineraryId of created.itineraries) {
      const [rows] = await connection.execute("SELECT id,saved_trip_id FROM trip_itineraries WHERE id=? AND user_id=?", [itineraryId, customerId]);
      if (!rows.length) continue;
      const savedTripId = rows[0].saved_trip_id;
      await connection.execute("DELETE ii FROM itinerary_items ii JOIN itinerary_days d ON d.id=ii.day_id WHERE d.itinerary_id=?", [itineraryId]);
      await connection.execute("DELETE FROM itinerary_days WHERE itinerary_id=?", [itineraryId]);
      await connection.execute("DELETE FROM trip_itineraries WHERE id=? AND user_id=?", [itineraryId, customerId]);
      const [refs] = await connection.execute("SELECT COUNT(*) AS n FROM trip_itineraries WHERE saved_trip_id=?", [savedTripId]);
      if (Number(refs[0]?.n) === 0) await connection.execute("DELETE FROM saved_trips WHERE id=? AND user_id=?", [savedTripId, customerId]);
    }

    // Remove only notifications attached to the two dedicated test users.
    for (const ownerId of [customerId, adminId].filter(Boolean)) {
      const [rows] = await connection.execute("SELECT id FROM notifications WHERE user_id=?", [ownerId]);
      for (const row of rows) {
        const [removed] = await connection.execute("DELETE FROM notifications WHERE id=? AND user_id=?", [row.id, ownerId]);
        if (removed.affectedRows === 1) created.notifications.push({ id: Number(row.id), ownerId, cleaned: true });
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    cleanupIssues.push(`record cleanup transaction failed (${error?.code || error?.name || "unknown"})`);
  } finally {
    connection.release();
  }

  // Account deletion requires a clean FK audit for each exact test user. Unknown children stop cleanup.
  const fkTables = [
    "admin_activity_logs:admin_id", "ai_conversations:user_id", "ai_usage_logs:user_id", "blogs:author_id",
    "bookings:user_id", "cancellation_requests:user_id", "community_comments:user_id", "community_likes:user_id",
    "community_posts:user_id", "notifications:user_id", "review_votes:user_id", "reviews:user_id",
    "saved_trips:user_id", "trip_itineraries:user_id", "user_tokens:user_id", "wishlist_items:user_id",
  ];
  for (const account of created.users.slice().reverse()) {
    const children = [];
    for (const tableColumn of fkTables) {
      const [table, column] = tableColumn.split(":");
      const count = await scalar(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column}=?`, [account.id]);
      if (count) children.push(`${table}:${count}`);
    }
    if (children.length) {
      cleanupIssues.push(`user:${account.id} retained because dependent rows remain: ${children.join(",")}`);
      continue;
    }
    const [users] = await db.execute("SELECT id,email FROM users WHERE id=? AND email=?", [account.id, account.email]);
    if (!users.length) continue;
    const [removed] = await db.execute("DELETE FROM users WHERE id=? AND email=?", [account.id, account.email]);
    if (removed.affectedRows !== 1) cleanupIssues.push(`user:${account.id} exact deletion was not confirmed`);
  }

  // Verify no captured record remains. Any remaining IDs are reported and never broadened into a cleanup query.
  for (const account of created.users) {
    const [rows] = await db.execute("SELECT id FROM users WHERE id=? AND email=?", [account.id, account.email]);
    if (rows.length && !cleanupIssues.some((issue) => issue.includes(`user:${account.id}`))) cleanupIssues.push(`user:${account.id} remains after cleanup`);
  }

  const remaining = {};
  const verifyRows = async (label, table, ids) => {
    const unique = [...new Set(ids.filter(Boolean).map(Number))];
    const stillThere = [];
    for (const id of unique) {
      const [rows] = await db.execute(`SELECT id FROM ${table} WHERE id=?`, [id]);
      if (rows.length) stillThere.push(id);
    }
    remaining[label] = stillThere;
    return { created: unique, cleaned: unique.filter((id) => !stillThere.includes(id)) };
  };
  const summary = {
    customerAccountIds: created.users.filter((item) => item.email === credentials.customerEmail).map((item) => item.id),
    adminAccountIds: created.users.filter((item) => item.email === credentials.adminEmail).map((item) => item.id),
    address: await verifyRows("user_addresses", "user_addresses", created.addresses),
    wishlist: await verifyRows("wishlist_items", "wishlist_items", created.wishlist),
    itinerary: await verifyRows("trip_itineraries", "trip_itineraries", created.itineraries),
    travelEnquiry: await verifyRows("travel_enquiries", "travel_enquiries", created.enquiries),
    contactInquiry: await verifyRows("contact_inquiries", "contact_inquiries", created.contacts.map((item) => item.id)),
    supportTicket: await verifyRows("support_tickets", "support_tickets", created.tickets),
    review: await verifyRows("reviews", "reviews", created.reviews),
    communityPost: await verifyRows("community_posts", "community_posts", created.posts),
    booking: await verifyRows("bookings", "bookings", created.bookings.map((item) => item.id)),
    cancellation: await verifyRows("cancellation_requests", "cancellation_requests", created.cancellations),
    notification: await verifyRows("notifications", "notifications", created.notifications.map((item) => item.id)),
    remaining,
    cleanupIssues,
  };
  summary.accounts = { created: created.users.map((item) => item.id), cleaned: [] };
  for (const account of created.users) {
    const [rows] = await db.execute("SELECT id FROM users WHERE id=? AND email=?", [account.id, account.email]);
    if (!rows.length) summary.accounts.cleaned.push(account.id);
    else (remaining.users ||= []).push(account.id);
  }
  process.stdout.write(`LIVE_TEST_RECORD_SUMMARY ${JSON.stringify(summary)}\n`);
}

const liveCredentialsAvailable = Boolean(marker && Object.values(credentials).every(Boolean));

test("dedicated customer/admin live integration workflows", {
  timeout: 300000,
  skip: liveCredentialsAvailable ? false : "set process-scoped LIVE_TEST_* variables and LIVE_TEST_RUN_MARKER to opt in",
}, async (t) => {
  const missing = Object.entries(credentials).filter(([, value]) => !value).map(([name]) => name);
  if (!marker || missing.length) throw new Error(`Missing process-scoped test configuration: ${[...missing, ...(!marker ? ["LIVE_TEST_RUN_MARKER"] : [])].join(", ")}`);

  try {
    check(credentials.customerEmail.endsWith("@example.test") && credentials.adminEmail.endsWith("@example.test"), "test account emails must use the reserved example.test domain");
    const [existingRows, fixtureRows] = await Promise.all([
      db.execute("SELECT COUNT(*) AS n FROM users WHERE email IN (?,?)", [credentials.customerEmail, credentials.adminEmail]),
      db.execute("SELECT (SELECT id FROM packages WHERE status='active' ORDER BY id LIMIT 1) AS package_id,(SELECT id FROM destinations WHERE status='active' ORDER BY id LIMIT 1) AS destination_id"),
    ]);
    const existing = existingRows[0][0];
    const fixtures = fixtureRows[0][0];
    check(Number(existing.n) === 0, "generated test emails already exist; refusing to reuse an account");
    packageId = Number(fixtures?.package_id);
    destinationId = Number(fixtures?.destination_id);
    check(packageId > 0 && destinationId > 0, "active package and destination fixtures are required");

    await t.test("registration, guarded admin promotion, login and role authorization", async () => {
      const customer = await registerAndLogin(credentials.customerEmail, credentials.customerPassword, `DD Live Customer ${marker}`);
      customerId = customer.id;
      customerToken = customer.token;
      const admin = await registerAndLogin(credentials.adminEmail, credentials.adminPassword, `DD Live Admin ${marker}`);
      adminId = admin.id;
      await promoteNewAdmin(adminId, credentials.adminEmail);
      const adminLogin = await call("POST", "/api/auth/login", { body: { email: credentials.adminEmail, password: credentials.adminPassword } });
      expectStatus(adminLogin, [200], "promoted admin login");
      adminToken = adminLogin.data.token;
      check(adminLogin.data?.user?.role === "admin", "admin login must reflect the promoted role");
      const [verified] = await db.execute("SELECT id,email,role,status FROM users WHERE id IN (?,?) ORDER BY id", [customerId, adminId]);
      check(verified.length === 2 && verified.some((row) => Number(row.id) === customerId && row.role === "customer") && verified.some((row) => Number(row.id) === adminId && row.role === "admin" && row.status === "active"), "live database account roles must match the isolated test setup");
      expectStatus(await call("GET", "/api/auth/me", { token: customerToken }), [200], "customer auth/me");
      expectStatus(await call("GET", "/api/auth/me", { token: adminToken }), [200], "admin auth/me");
      expectStatus(await call("GET", "/api/admin/analytics/summary", { token: customerToken }), [403], "customer denied admin analytics");
      expectStatus(await call("GET", "/api/admin/analytics/summary", { token: adminToken }), [200], "admin analytics summary");
      expectStatus(await call("GET", "/api/admin/enquiries", { token: adminToken }), [200], "admin enquiry list");
    });

    if (!customerToken || !adminToken) return;

    await t.test("profile, address, preferences and wishlist ownership/persistence", async () => {
      const profile = await call("GET", "/api/profile", { token: customerToken });
      expectStatus(profile, [200], "customer profile");
      check(!Object.hasOwn(profile.data?.profile || {}, "password_hash"), "profile must not expose password_hash");
      expectStatus(await call("PUT", "/api/profile", { token: customerToken, body: { full_name: `DD Live Customer ${marker}` } }), [200], "update own profile");
      expectStatus(await call("GET", "/api/profile/preferences", { token: customerToken }), [200], "get own preferences");
      expectStatus(await call("PUT", "/api/profile/preferences", { token: customerToken, body: { preferred_destination: `DD test ${marker}` } }), [200], "update own preferences");
      const address = await call("POST", "/api/profile/addresses", { token: customerToken, body: { address_line: `Test ${marker}`, city: "Test City", state: "Test State", postal_code: "560001", country: "India", is_default: false } });
      expectStatus(address, [201], "create own address");
      const addressId = idOf(address, "address.id", "data.address.id", "id");
      created.addresses.push(addressId);
      expectStatus(await call("GET", "/api/profile/addresses", { token: customerToken }), [200], "list own addresses");
      expectStatus(await call("DELETE", `/api/profile/addresses/${addressId}`, { token: customerToken }), [200], "delete own address");

      for (const item of [{ destination_id: destinationId }, { package_id: packageId }]) {
        const add = await call("POST", "/api/wishlist", { token: customerToken, body: item });
        expectStatus(add, [201, 200], "add wishlist item");
        const wishlistId = idOf(add, "item.id", "wishlistItem.id", "wishlist.id", "data.item.id", "data.wishlistItem.id", "id");
        created.wishlist.push(wishlistId);
        expectStatus(await call("GET", "/api/wishlist", { token: customerToken }), [200], "list own wishlist");
        const query = item.destination_id ? `destination_id=${destinationId}` : `package_id=${packageId}`;
        expectStatus(await call("GET", `/api/wishlist/check?${query}`, { token: customerToken }), [200], "check own wishlist");
        expectStatus(await call("DELETE", `/api/wishlist/${wishlistId}`, { token: adminToken }), [404], "other user cannot delete wishlist item");
        expectStatus(await call("DELETE", `/api/wishlist/${wishlistId}`, { token: customerToken }), [200], "owner deletes wishlist item");
      }
      const [left] = await db.execute("SELECT COUNT(*) AS n FROM wishlist_items WHERE user_id=?", [customerId]);
      check(Number(left[0].n) === 0, "wishlist API changes must persist and owned deletes must remove both test items");
    });

    await t.test("manual itinerary persistence and cross-account ownership", async () => {
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const trip = { destination: `DD test ${marker}`, startDate: tomorrow, endDate: tomorrow, travelers: 1, budget: "100000.00", travelStyle: "Budget", interests: ["Nature"], transport: "Train" };
      const body = { trip, days: [{ title: "Test day", activities: [{ time: "09:00", title: "Test activity", location: "Test location", type: "Visit", duration: "1 hour", estimatedCost: "0.00" }] }], totalEstimatedCost: "0.00" };
      const create = await call("POST", "/api/itineraries", { token: customerToken, body });
      expectStatus(create, [201], "create manual itinerary without AI provider");
      const itineraryId = idOf(create, "itinerary.id", "id");
      created.itineraries.push(itineraryId);
      expectStatus(await call("GET", "/api/itineraries", { token: customerToken }), [200], "list own itineraries");
      expectStatus(await call("GET", `/api/itineraries/${itineraryId}`, { token: customerToken }), [200], "get own itinerary");
      expectStatus(await call("GET", `/api/itineraries/${itineraryId}`, { token: adminToken }), [404], "other account cannot read itinerary");
      expectStatus(await call("PUT", `/api/itineraries/${itineraryId}`, { token: adminToken, body }), [404], "other account cannot update itinerary");
      expectStatus(await call("PUT", `/api/itineraries/${itineraryId}`, { token: customerToken, body }), [200], "owner updates itinerary");
      const [persisted] = await db.execute("SELECT it.id,st.user_id FROM trip_itineraries it JOIN saved_trips st ON st.id=it.saved_trip_id WHERE it.id=? AND it.user_id=? AND st.user_id=?", [itineraryId, customerId, customerId]);
      check(persisted.length === 1, "itinerary and saved trip must persist for the authenticated owner");
      expectStatus(await call("DELETE", `/api/itineraries/${itineraryId}`, { token: customerToken }), [200], "owner deletes itinerary tree");
    });

    await t.test("travel enquiry and support ticket customer/admin workflows", async () => {
      const future = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
      const enquiry = await call("POST", "/api/enquiries", { token: customerToken, body: { destination_id: destinationId, startDate: future, adults: 1, children: 0, message: `DD test enquiry ${marker}` } });
      expectStatus(enquiry, [201], "create owned travel enquiry");
      const enquiryId = idOf(enquiry, "enquiry.id", "id");
      created.enquiries.push(enquiryId);
      expectStatus(await call("GET", "/api/enquiries/mine", { token: customerToken }), [200], "list own enquiries");
      expectStatus(await call("GET", `/api/enquiries/${enquiryId}`, { token: customerToken }), [200], "get own enquiry");
      expectStatus(await call("GET", `/api/enquiries/${enquiryId}`, { token: adminToken }), [404], "customer enquiry endpoint enforces ownership");
      expectStatus(await call("GET", `/api/admin/enquiries/${enquiryId}`, { token: adminToken }), [200], "admin reads enquiry");
      expectStatus(await call("PATCH", `/api/admin/enquiries/${enquiryId}/status`, { token: adminToken, body: { status: "contacted" } }), [200], "admin updates enquiry status");

      const ticket = await call("POST", "/api/support/tickets", { token: customerToken, body: { subject: `DD test ticket ${marker}`, description: `Dedicated support test ${marker} with sufficient text.`, priority: "low" } });
      expectStatus(ticket, [201], "create support ticket");
      const ticketId = idOf(ticket, "ticket.id", "id");
      created.tickets.push(ticketId);
      expectStatus(await call("GET", "/api/support/tickets", { token: customerToken }), [200], "list own support tickets");
      expectStatus(await call("GET", `/api/support/tickets/${ticketId}`, { token: customerToken }), [200], "get own support ticket");
      expectStatus(await call("POST", `/api/support/tickets/${ticketId}/messages`, { token: customerToken, body: { message: `Customer reply ${marker}` } }), [201], "customer adds ticket message");
      expectStatus(await call("GET", `/api/admin/support/tickets/${ticketId}`, { token: adminToken }), [200], "admin reads support ticket");
      expectStatus(await call("GET", `/api/admin/support/tickets/${ticketId}/messages`, { token: adminToken }), [200], "admin reads support conversation");
      expectStatus(await call("POST", `/api/admin/support/tickets/${ticketId}/messages`, { token: adminToken, body: { message: `Admin reply ${marker}` } }), [201], "admin replies to support ticket");
      expectStatus(await call("GET", `/api/support/tickets/${ticketId}/messages`, { token: customerToken }), [200], "customer reads support conversation");
      const [persisted] = await db.execute("SELECT COUNT(*) AS n FROM support_messages WHERE ticket_id=?", [ticketId]);
      check(Number(persisted[0].n) >= 2, "customer and admin support replies must persist as conversation messages");
    });

    await t.test("contact, booking and cancellation remain unpaid and pending", async () => {
      const subject = `DD-LIVE-${marker}`;
      const contact = await call("POST", "/api/contact", { body: { name: `Test ${marker}`, email: credentials.customerEmail, subject, message: `Contact form test ${marker} with enough text.` } });
      expectStatus(contact, [201], "create isolated contact inquiry");
      const contactId = idOf(contact, "inquiry.id", "id");
      created.contacts.push({ id: contactId, subject });
      expectStatus(await call("GET", `/api/admin/contact-inquiries/${contactId}`, { token: adminToken }), [200], "admin reads contact inquiry");
      expectStatus(await call("PATCH", `/api/admin/contact-inquiries/${contactId}/status`, { token: adminToken, body: { status: "in_progress" } }), [200], "admin updates contact inquiry");

      const travelDate = new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10);
      const booking = await call("POST", "/api/bookings", { token: customerToken, body: { package_id: packageId, travel_date: travelDate, adults: 1, children: 0, travellers: [{ full_name: `Traveller ${marker}`, age: 30, gender: "unspecified", traveller_type: "adult" }] } });
      expectStatus(booking, [201], "create pending unpaid booking");
      const bookingId = idOf(booking, "booking.id", "id");
      const bookingCode = booking.data?.booking?.booking_code;
      check(typeof bookingCode === "string" && bookingCode.startsWith("DD"), "booking code must be generated by server");
      check(booking.data?.booking?.booking_status === "pending" && booking.data?.booking?.payment_status === "unpaid", "new booking must remain pending and unpaid");
      created.bookings.push({ id: bookingId, code: bookingCode });
      expectStatus(await call("GET", "/api/bookings", { token: customerToken }), [200], "list own bookings");
      expectStatus(await call("GET", `/api/bookings/${bookingId}`, { token: customerToken }), [200], "get own booking");
      expectStatus(await call("GET", `/api/bookings/${bookingId}`, { token: adminToken }), [404], "booking detail enforces owner scope");
      expectStatus(await call("GET", "/api/bookings/admin", { token: adminToken }), [200], "admin lists bookings");
      expectStatus(await call("GET", `/api/bookings/code/${bookingCode}/tracking`, { token: customerToken }), [200], "owner tracks booking by code");
      expectStatus(await call("PUT", `/api/bookings/${bookingId}/travellers`, { token: customerToken, body: { travellers: [{ full_name: `Updated Traveller ${marker}`, age: 31, gender: "unspecified", traveller_type: "adult" }] } }), [200], "owner updates traveller details");
      const cancel = await call("POST", `/api/bookings/${bookingId}/cancellation-requests`, { token: customerToken, body: { reason: `Test cancellation ${marker}` } });
      expectStatus(cancel, [201], "request booking cancellation without refund");
      const cancellationId = idOf(cancel, "cancellation.id", "id");
      created.cancellations.push(cancellationId);
      check(cancel.data?.cancellation?.status === "requested", "cancellation must remain a request");
      expectStatus(await call("GET", `/api/bookings/${bookingId}/cancellation-requests`, { token: customerToken }), [200], "list own cancellation requests");
      expectStatus(await call("PATCH", `/api/bookings/cancellation-requests/${cancellationId}`, { token: customerToken, body: { status: "rejected" } }), [403], "customer cannot decide cancellation");
      expectStatus(await call("PATCH", `/api/bookings/cancellation-requests/${cancellationId}`, { token: adminToken, body: { status: "rejected" } }), [200], "admin rejects cancellation request without refund");
      const [persisted] = await db.execute("SELECT booking_status,payment_status,total_amount FROM bookings WHERE id=? AND user_id=? AND booking_code=?", [bookingId, customerId, bookingCode]);
      check(persisted.length === 1 && persisted[0].booking_status === "pending" && persisted[0].payment_status === "unpaid", "verified DB booking state must not imply payment or confirmation");
      check(Number(await scalar("SELECT COUNT(*) AS n FROM payments WHERE booking_id=?", [bookingId])) === 0, "booking test must not create any payment rows");
    });

    await t.test("review/community ownership, moderation queues and notification persistence", async () => {
      const review = await call("POST", "/api/reviews", { token: customerToken, body: { destination_id: destinationId, rating: 5, title: `DD test review ${marker}`, review_text: `Dedicated live test review text ${marker}; this is only test content.` } });
      expectStatus(review, [201], "create pending destination review");
      const reviewId = idOf(review, "review.id", "id");
      created.reviews.push(reviewId);
      expectStatus(await call("GET", "/api/reviews/mine", { token: customerToken }), [200], "list own reviews");
      expectStatus(await call("GET", `/api/reviews/${reviewId}`, { token: customerToken }), [200], "read own pending review");
      expectStatus(await call("GET", `/api/reviews/${reviewId}`, { token: adminToken }), [404], "review detail enforces ownership for non-owner");
      expectStatus(await call("GET", "/api/admin/reviews?status=pending", { token: adminToken }), [200], "admin reads pending review queue");
      expectStatus(await call("DELETE", `/api/reviews/${reviewId}`, { token: customerToken }), [200], "owner deletes pending review");

      const post = await call("POST", "/api/community/posts", { token: customerToken, body: { title: `DD test post ${marker}`, caption: `Dedicated community post ${marker} for isolated integration testing.`, destination_id: destinationId } });
      expectStatus(post, [201], "create community post for moderation");
      const postId = idOf(post, "post.id", "id");
      created.posts.push(postId);
      expectStatus(await call("GET", "/api/admin/community/posts?status=pending", { token: adminToken }), [200], "admin reads pending community queue");
      expectStatus(await call("DELETE", `/api/community/posts/${postId}`, { token: adminToken }), [404], "other account cannot delete community post");
      expectStatus(await call("DELETE", `/api/community/posts/${postId}`, { token: customerToken }), [200], "owner deletes unreferenced community post");

      expectStatus(await call("GET", "/api/notifications", { token: customerToken }), [200], "list own notifications");
      expectStatus(await call("GET", "/api/notifications/unread-count", { token: customerToken }), [200], "count own unread notifications");
      const [rows] = await db.execute("SELECT id FROM notifications WHERE user_id=? ORDER BY id", [customerId]);
      for (const row of rows) created.notifications.push({ id: Number(row.id), ownerId: customerId });
      if (rows.length) {
        expectStatus(await call("PATCH", `/api/notifications/${rows[0].id}/read`, { token: customerToken }), [200], "mark own notification read");
        expectStatus(await call("DELETE", `/api/notifications/${rows.at(-1).id}`, { token: adminToken }), [404], "other account cannot delete notification");
      }
      const [persisted] = await db.execute("SELECT COUNT(*) AS n FROM notifications WHERE user_id=?", [customerId]);
      check(Number(persisted[0].n) === rows.length, "notification persistence must remain user scoped");
    });

    await t.test("admin analytics read-only endpoints and customer denial", async () => {
      const paths = ["summary", "revenue?from=2025-01-01&to=2026-12-31&group=month", "bookings?from=2025-01-01&to=2026-12-31&group=month", "packages", "destinations", "customers", "enquiries", "reviews"];
      for (const path of paths) expectStatus(await call("GET", `/api/admin/analytics/${path}`, { token: adminToken }), [200], `admin analytics ${path.split("?")[0]}`);
      expectStatus(await call("GET", "/api/admin/analytics/customers", { token: customerToken }), [403], "customer denied customer analytics");
      expectStatus(await call("GET", "/api/admin/reviews", { token: customerToken }), [403], "customer denied admin review queue");
    });
  } finally {
    if (created.users.length) {
      try { await cleanup(); }
      catch (error) { cleanupIssues.push(`cleanup aborted (${error?.code || error?.name || "unknown"})`); }
    }
    if (cleanupIssues.length) {
      // Emit only isolated record IDs and sanitized reasons; credentials and tokens are never included.
      process.stderr.write(`LIVE_TEST_CLEANUP_REQUIRES_ATTENTION ${JSON.stringify(cleanupIssues)}\n`);
    }
    await db.end();
  }

  check(cleanupIssues.length === 0, "all test-created records and accounts must be safely cleaned up");
});

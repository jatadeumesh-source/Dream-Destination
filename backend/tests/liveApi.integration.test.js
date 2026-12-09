import test from "node:test";
import assert from "node:assert/strict";

// Opt-in live suite. It uses only HTTP against the running backend. This phase
// deliberately sends no valid write request and needs no customer credentials.
const baseUrl = (process.env.DD_LIVE_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");
const checks = [];
const add = (module, method, route, path, expected, body, blockedStatuses = []) => checks.push({module,method,route,path,expected,body,blockedStatuses});
const protectedRoute = (module, method, route, path, body) => add(module,method,route,path,[401],body);

// 1. Authentication & Authorization (invalid public requests; protected calls unauthenticated)
add("1 Auth", "POST", "/api/auth/register", "/api/auth/register", [400], {});
add("1 Auth", "POST", "/api/auth/login", "/api/auth/login", [400], {});
protectedRoute("1 Auth", "GET", "/api/auth/me", "/api/auth/me");
protectedRoute("1 Auth", "PUT", "/api/auth/change-password", "/api/auth/change-password", {});
add("1 Auth", "POST", "/api/auth/forgot-password", "/api/auth/forgot-password", [400], {});
add("1 Auth", "POST", "/api/auth/reset-password", "/api/auth/reset-password", [400], {});
add("1 Auth", "POST", "/api/auth/verify-email", "/api/auth/verify-email", [400], {});
add("1 Auth", "POST", "/api/auth/resend-verification", "/api/auth/resend-verification", [400], {});
protectedRoute("1 Auth", "POST", "/api/auth/logout", "/api/auth/logout", {});

// 2. Profile Management
protectedRoute("2 Profile", "GET", "/api/profile", "/api/profile");
protectedRoute("2 Profile", "PUT", "/api/profile", "/api/profile", {});
protectedRoute("2 Profile", "POST", "/api/profile/image", "/api/profile/image", {});
protectedRoute("2 Profile", "GET", "/api/profile/addresses", "/api/profile/addresses");
protectedRoute("2 Profile", "POST", "/api/profile/addresses", "/api/profile/addresses", {});
protectedRoute("2 Profile", "PUT", "/api/profile/addresses/:id", "/api/profile/addresses/1", {});
protectedRoute("2 Profile", "DELETE", "/api/profile/addresses/:id", "/api/profile/addresses/1");
protectedRoute("2 Profile", "GET", "/api/profile/preferences", "/api/profile/preferences");
protectedRoute("2 Profile", "PUT", "/api/profile/preferences", "/api/profile/preferences", {});

// 3. Wishlist Management
protectedRoute("3 Wishlist", "POST", "/api/wishlist", "/api/wishlist", {});
protectedRoute("3 Wishlist", "GET", "/api/wishlist/check", "/api/wishlist/check?destination_id=1");
protectedRoute("3 Wishlist", "GET", "/api/wishlist", "/api/wishlist");
protectedRoute("3 Wishlist", "DELETE", "/api/wishlist/:id", "/api/wishlist/1");

// 4. Destinations Management — actual live fixtures confirmed by read-only DB query.
add("4 Destinations", "GET", "/api/destinations", "/api/destinations?page=1&limit=2", [200]);
add("4 Destinations", "GET", "/api/destinations/featured", "/api/destinations/featured", [200]);
add("4 Destinations", "GET", "/api/destinations/search", "/api/destinations/search?q=Goa", [200]);
add("4 Destinations", "GET", "/api/destinations/id/:id", "/api/destinations/id/1", [200]);
add("4 Destinations", "GET", "/api/destinations/slug/:slug", "/api/destinations/slug/goa", [200]);
add("4 Destinations", "GET", "/api/destinations/:id/attractions", "/api/destinations/1/attractions", [200]);

// 5. Packages Management — actual live fixtures confirmed by read-only DB query.
add("5 Packages", "GET", "/api/packages", "/api/packages?page=1&limit=2", [200]);
add("5 Packages", "GET", "/api/packages/featured", "/api/packages/featured", [200]);
add("5 Packages", "GET", "/api/packages/search", "/api/packages/search?q=Goa", [200]);
add("5 Packages", "GET", "/api/packages/id/:id", "/api/packages/id/1", [200]);
add("5 Packages", "GET", "/api/packages/slug/:slug", "/api/packages/slug/goa-beach-escape", [200]);
add("5 Packages", "GET", "/api/packages/:id/destinations", "/api/packages/1/destinations", [200]);

// 6. Search, Filters & Offers
add("6 Search & Offers", "GET", "/api/search", "/api/search?q=Goa", [200]);
add("6 Search & Offers", "GET", "/api/offers", "/api/offers", [200]);
add("6 Search & Offers", "GET", "/api/offers/search", "/api/offers/search?q=not-a-live-offer", [200]);
add("6 Search & Offers", "GET", "/api/offers/:id", "/api/offers/999999999", [404]);
add("6 Search & Offers", "POST", "/api/coupons/validate", "/api/coupons/validate", [400], {});

// 7. AI Trip Planner & Itinerary Management — no provider call; AI routes must reject missing auth first.
protectedRoute("7 AI & Itineraries", "POST", "/api/ai/trip-planner/generate", "/api/ai/trip-planner/generate", {});
protectedRoute("7 AI & Itineraries", "POST", "/api/ai/assistant/messages", "/api/ai/assistant/messages", {});
protectedRoute("7 AI & Itineraries", "GET", "/api/ai/conversations", "/api/ai/conversations");
protectedRoute("7 AI & Itineraries", "GET", "/api/ai/conversations/:id/messages", "/api/ai/conversations/1/messages");
protectedRoute("7 AI & Itineraries", "DELETE", "/api/ai/conversations/:id", "/api/ai/conversations/1");
protectedRoute("7 AI & Itineraries", "POST", "/api/itineraries", "/api/itineraries", {});
protectedRoute("7 AI & Itineraries", "GET", "/api/itineraries", "/api/itineraries");
protectedRoute("7 AI & Itineraries", "GET", "/api/itineraries/:id", "/api/itineraries/1");
protectedRoute("7 AI & Itineraries", "PUT", "/api/itineraries/:id", "/api/itineraries/1", {});
protectedRoute("7 AI & Itineraries", "DELETE", "/api/itineraries/:id", "/api/itineraries/1");

// 8. Smart Travel Tools — free services may be called; invalid route request avoids Google Routes.
add("8 Travel Tools", "GET", "/api/travel-tools/weather", "/api/travel-tools/weather?destination_id=1", [200,404,422], undefined, [502,504]);
add("8 Travel Tools", "GET", "/api/travel-tools/currency/currencies", "/api/travel-tools/currency/currencies", [200], undefined, [502,504]);
add("8 Travel Tools", "GET", "/api/travel-tools/currency/convert", "/api/travel-tools/currency/convert?amount=1&from=INR&to=USD", [200], undefined, [502,504]);
add("8 Travel Tools", "GET", "/api/travel-tools/local-time", "/api/travel-tools/local-time?timezone=Asia%2FKolkata", [200]);
add("8 Travel Tools", "POST", "/api/travel-tools/distance", "/api/travel-tools/distance", [200], {origin_lat:19.076,origin_lng:72.8777,destination_lat:15.2993,destination_lng:74.124});
add("8 Travel Tools", "POST", "/api/travel-tools/route", "/api/travel-tools/route", [400], {start:"Mumbai",destination:"Pune",mode:"airplane"});

// 9. Booking & Traveller Management
protectedRoute("9 Bookings", "GET", "/api/bookings/admin", "/api/bookings/admin");
protectedRoute("9 Bookings", "GET", "/api/bookings/code/:code/tracking", "/api/bookings/code/DDINVALID123456/tracking");
protectedRoute("9 Bookings", "POST", "/api/bookings", "/api/bookings", {});
protectedRoute("9 Bookings", "GET", "/api/bookings", "/api/bookings");
protectedRoute("9 Bookings", "GET", "/api/bookings/:id", "/api/bookings/1");
protectedRoute("9 Bookings", "PUT", "/api/bookings/:id/travellers", "/api/bookings/1/travellers", {});
protectedRoute("9 Bookings", "POST", "/api/bookings/:id/cancellation-requests", "/api/bookings/1/cancellation-requests", {});
protectedRoute("9 Bookings", "GET", "/api/bookings/:id/cancellation-requests", "/api/bookings/1/cancellation-requests");
protectedRoute("9 Bookings", "PATCH", "/api/bookings/cancellation-requests/:id", "/api/bookings/cancellation-requests/1", {});

// 10. Razorpay Payment Integration — no charge/refund; webhook invalid signature is rejected before persistence.
protectedRoute("10 Payments", "POST", "/api/payments/orders", "/api/payments/orders", {});
protectedRoute("10 Payments", "POST", "/api/payments/verify", "/api/payments/verify", {});
protectedRoute("10 Payments", "GET", "/api/payments/admin", "/api/payments/admin");
protectedRoute("10 Payments", "GET", "/api/payments", "/api/payments");
protectedRoute("10 Payments", "GET", "/api/payments/:id", "/api/payments/1");
protectedRoute("10 Payments", "POST", "/api/payments/:id/refunds", "/api/payments/1/refunds", {});
add("10 Payments", "POST", "/api/payments/webhooks/razorpay", "/api/payments/webhooks/razorpay", [400], {}, [503]);

// 11. Enquiry, Contact & Support
add("11 Enquiry & Support", "POST", "/api/contact", "/api/contact", [400], {});
add("11 Enquiry & Support", "POST", "/api/enquiries", "/api/enquiries", [400], {});
protectedRoute("11 Enquiry & Support", "GET", "/api/enquiries/mine", "/api/enquiries/mine");
protectedRoute("11 Enquiry & Support", "GET", "/api/enquiries/:id", "/api/enquiries/1");
protectedRoute("11 Enquiry & Support", "POST", "/api/support/tickets", "/api/support/tickets", {});
protectedRoute("11 Enquiry & Support", "GET", "/api/support/tickets", "/api/support/tickets");
protectedRoute("11 Enquiry & Support", "GET", "/api/support/tickets/:id/messages", "/api/support/tickets/1/messages");
protectedRoute("11 Enquiry & Support", "POST", "/api/support/tickets/:id/messages", "/api/support/tickets/1/messages", {});
protectedRoute("11 Enquiry & Support", "GET", "/api/support/tickets/:id", "/api/support/tickets/1");
for (const [method,route,path,body] of [
 ["GET","/api/admin/contact-inquiries","/api/admin/contact-inquiries"],
 ["GET","/api/admin/contact-inquiries/:id","/api/admin/contact-inquiries/1"],
 ["PATCH","/api/admin/contact-inquiries/:id/status","/api/admin/contact-inquiries/1/status",{}],
 ["GET","/api/admin/enquiries","/api/admin/enquiries"],
 ["GET","/api/admin/enquiries/:id","/api/admin/enquiries/1"],
 ["PATCH","/api/admin/enquiries/:id/status","/api/admin/enquiries/1/status",{}],
 ["GET","/api/admin/support/tickets","/api/admin/support/tickets"],
 ["GET","/api/admin/support/tickets/:id/messages","/api/admin/support/tickets/1/messages"],
 ["POST","/api/admin/support/tickets/:id/messages","/api/admin/support/tickets/1/messages",{}],
 ["PATCH","/api/admin/support/tickets/:id/status","/api/admin/support/tickets/1/status",{}],
 ["GET","/api/admin/support/tickets/:id","/api/admin/support/tickets/1"],
]) protectedRoute("11 Enquiry & Support",method,route,path,body);

// 12. Reviews & Travel Community
add("12 Reviews & Community", "GET", "/api/reviews", "/api/reviews?page=1&limit=1", [200]);
protectedRoute("12 Reviews & Community", "GET", "/api/reviews/mine", "/api/reviews/mine");
protectedRoute("12 Reviews & Community", "POST", "/api/reviews", "/api/reviews", {});
protectedRoute("12 Reviews & Community", "POST", "/api/reviews/:id/helpful", "/api/reviews/1/helpful", {});
protectedRoute("12 Reviews & Community", "DELETE", "/api/reviews/:id/helpful", "/api/reviews/1/helpful");
add("12 Reviews & Community", "GET", "/api/reviews/:id", "/api/reviews/999999999", [404]);
protectedRoute("12 Reviews & Community", "PUT", "/api/reviews/:id", "/api/reviews/1", {});
protectedRoute("12 Reviews & Community", "DELETE", "/api/reviews/:id", "/api/reviews/1");
add("12 Reviews & Community", "GET", "/api/community/posts", "/api/community/posts?page=1&limit=1", [200]);
protectedRoute("12 Reviews & Community", "POST", "/api/community/posts", "/api/community/posts", {});
add("12 Reviews & Community", "GET", "/api/community/posts/:id/comments", "/api/community/posts/999999999/comments", [404]);
protectedRoute("12 Reviews & Community", "POST", "/api/community/posts/:id/comments", "/api/community/posts/1/comments", {});
protectedRoute("12 Reviews & Community", "POST", "/api/community/posts/:id/like", "/api/community/posts/1/like", {});
protectedRoute("12 Reviews & Community", "DELETE", "/api/community/posts/:id/like", "/api/community/posts/1/like");
add("12 Reviews & Community", "GET", "/api/community/posts/:id", "/api/community/posts/999999999", [404]);
protectedRoute("12 Reviews & Community", "PUT", "/api/community/posts/:id", "/api/community/posts/1", {});
protectedRoute("12 Reviews & Community", "DELETE", "/api/community/posts/:id", "/api/community/posts/1");
protectedRoute("12 Reviews & Community", "DELETE", "/api/community/comments/:id", "/api/community/comments/1");
protectedRoute("12 Reviews & Community", "GET", "/api/admin/reviews", "/api/admin/reviews");
protectedRoute("12 Reviews & Community", "PATCH", "/api/admin/reviews/:id/status", "/api/admin/reviews/1/status", {});
protectedRoute("12 Reviews & Community", "GET", "/api/admin/community/posts", "/api/admin/community/posts");
protectedRoute("12 Reviews & Community", "PATCH", "/api/admin/community/posts/:id/status", "/api/admin/community/posts/1/status", {});

// 13. Notifications Management
protectedRoute("13 Notifications", "GET", "/api/notifications/unread-count", "/api/notifications/unread-count");
protectedRoute("13 Notifications", "PATCH", "/api/notifications/read-all", "/api/notifications/read-all", {});
protectedRoute("13 Notifications", "DELETE", "/api/notifications", "/api/notifications");
protectedRoute("13 Notifications", "GET", "/api/notifications", "/api/notifications");
protectedRoute("13 Notifications", "PATCH", "/api/notifications/:id/read", "/api/notifications/1/read", {});
protectedRoute("13 Notifications", "DELETE", "/api/notifications/:id", "/api/notifications/1");

// 14. Admin Dashboard & Analytics
for (const path of ["summary","revenue?from=2026-01-01&to=2026-12-31","bookings?from=2026-01-01&to=2026-12-31","packages","destinations","customers","enquiries","reviews"]) {
 const actual = "/api/admin/analytics/" + path;
 const route = "/api/admin/analytics/" + path.split("?")[0];
 protectedRoute("14 Admin Analytics", "GET", route, actual);
}

// Health endpoints count separately from the 127 functional endpoints.
add("Health", "GET", "/api/health", "/api/health", [200]);
add("Health", "GET", "/api/health/db", "/api/health/db", [200]);

assert.equal(checks.length,129,"Live suite must cover every registered endpoint exactly once, including health.");
const results=[];
for (const item of checks) {
  test(`${item.module} ${item.method} ${item.route}`, async (t) => {
    let response;
    try {
      const init={method:item.method,signal:AbortSignal.timeout(15000)};
      if(item.body!==undefined){init.headers={"content-type":"application/json"};init.body=JSON.stringify(item.body);}
      response=await fetch(baseUrl+item.path,init);
    } catch {
      results.push({module:item.module,method:item.method,route:item.route,status:"BLOCKED",reason:"HTTP server unavailable or request timed out"});
      return t.skip("live server unavailable or timed out");
    }
    if(item.blockedStatuses.includes(response.status)){
      results.push({module:item.module,method:item.method,route:item.route,status:"BLOCKED",reason:`provider returned ${response.status}`});
      return t.skip(`provider unavailable (${response.status})`);
    }
    if(!item.expected.includes(response.status)){
      results.push({module:item.module,method:item.method,route:item.route,status:"FAIL",reason:`unexpected HTTP ${response.status}`});
      assert.fail(`${item.method} ${item.route} returned HTTP ${response.status}`);
    }
    results.push({module:item.module,method:item.method,route:item.route,status:"PASS",http_status:response.status});
  });
}

test("live endpoint audit tally",()=>{
  const tally={PASS:results.filter(x=>x.status==="PASS").length,FAIL:results.filter(x=>x.status==="FAIL").length,BLOCKED:results.filter(x=>x.status==="BLOCKED").length,NOT_TESTED:129-results.length};
  console.log("LIVE_API_AUDIT_TALLY="+JSON.stringify(tally));
  console.log("LIVE_API_AUDIT_MODULES="+JSON.stringify(Object.fromEntries([...new Set(checks.map(x=>x.module))].map(module=>[module,{total:checks.filter(x=>x.module===module).length,pass:results.filter(x=>x.module===module&&x.status==="PASS").length,fail:results.filter(x=>x.module===module&&x.status==="FAIL").length,blocked:results.filter(x=>x.module===module&&x.status==="BLOCKED").length,not_tested:checks.filter(x=>x.module===module).length-results.filter(x=>x.module===module).length}]))));
  assert.equal(tally.FAIL,0,"One or more live endpoints returned an unexpected status.");
  assert.equal(tally.NOT_TESTED,0,"Every registered endpoint must receive a safe request.");
});

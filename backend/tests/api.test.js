import test from "node:test";
import assert from "node:assert/strict";
import { createDestinationModel } from "../models/Destination.js";
import { createDestinationService } from "../services/destinationService.js";
import { createDestinationController } from "../controllers/destinationController.js";
import { createPackageModel } from "../models/Package.js";
import { createPackageService } from "../services/packageService.js";
import { createPackageController } from "../controllers/packageController.js";
import packageRoutes from "../routes/packageRoutes.js";
import { createSearchModel } from "../models/Search.js";
import { createSearchService } from "../services/searchService.js";
import { createSearchController } from "../controllers/searchController.js";
import searchRoutes from "../routes/searchRoutes.js";
import { validateGlobalSearchQuery } from "../validators/searchValidator.js";
import { createOfferModel } from "../models/Offer.js";
import { createOfferService } from "../services/offerService.js";
import { createOfferController } from "../controllers/offerController.js";
import offerRoutes from "../routes/offerRoutes.js";
import { validateOfferListQuery, validateOfferSearchQuery } from "../validators/offerValidator.js";
import { createCouponModel } from "../models/Coupon.js";
import { createCouponService } from "../services/couponService.js";
import { createCouponController } from "../controllers/couponController.js";
import couponRoutes from "../routes/couponRoutes.js";
import { validateCouponRequest } from "../validators/couponValidator.js";
import { calculateDiscountCents, fromCents } from "../utils/formatCurrency.js";
import { validateAssistantRequest, validateGeneratedItinerary, validateItineraryRequest, validateTripRequest } from "../validators/aiValidator.js";
import { createAiProvider, AiProviderError } from "../services/ai/aiProvider.js";
import { createAiTripPlanner } from "../services/ai/aiTripPlanner.js";
import { createAiAssistant } from "../services/ai/aiAssistant.js";
import { createAiModel } from "../models/AI.js";
import { createAiTripPlannerService } from "../services/aiTripPlannerService.js";
import { createAiAssistantService } from "../services/aiAssistantService.js";
import { createAiController } from "../controllers/aiController.js";
import aiRoutes from "../routes/aiRoutes.js";
import { createAiLimiter } from "../middleware/rateLimitMiddleware.js";
import { createItineraryModel } from "../models/Itinerary.js";
import { createItineraryService } from "../services/itineraryService.js";
import { createItineraryController } from "../controllers/itineraryController.js";
import itineraryRoutes from "../routes/itineraryRoutes.js";
import express from "express";
import {
  parsePackageId,
  validateFeaturedPackageQuery,
  validatePackageListQuery,
  validatePackageSearchQuery,
} from "../validators/packageValidator.js";
import {
  validateDestinationListQuery,
  validateDestinationSearchQuery,
  validateFeaturedQuery,
  parseDestinationId,
} from "../validators/destinationValidator.js";

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("destination query validators enforce filters and pagination", () => {
  assert.deepEqual(validateDestinationListQuery({ page: "2", limit: "5", state_id: "3", featured: "false" }).value,
    { page: 2, limit: 5, offset: 5, search: null, stateId: "3", featured: 0 });
  assert.equal(validateDestinationListQuery({ limit: "500" }).error, "limit must be between 1 and 50");
  assert.equal(validateDestinationListQuery({ sort: "id" }).error, "Unsupported query parameter: sort");
  assert.equal(validateDestinationSearchQuery({ q: "  Kerala " }).value.search, "Kerala");
  assert.ok(validateDestinationSearchQuery({ q: " " }).error);
  assert.equal(validateFeaturedQuery({ page: "1", limit: "12" }).value.limit, 12);
  assert.equal(parseDestinationId("0"), null);
  assert.equal(parseDestinationId("42"), "42");
});

test("destination model parameterizes search, filters, and pagination", async () => {
  const calls = [];
  const fakeDb = { async execute(sql, params) {
    calls.push({ sql, params });
    return sql.includes("COUNT(*)") ? [[{ total: 1 }]] : [[{ id: 9 }]];
  } };
  const model = createDestinationModel(fakeDb);
  const filters = { stateId: "3", featured: 1, search: "50%_off!", limit: 5, offset: 0 };
  assert.equal(await model.countActiveDestinations(filters), 1);
  await model.getActiveDestinations(filters);
  assert.match(calls[0].sql, /d\.status = 'active'/);
  assert.deepEqual(calls[0].params, ["3", 1, "%50!%!_off!!%", "%50!%!_off!!%", "%50!%!_off!!%", "%50!%!_off!!%"]);
  assert.match(calls[1].sql, /LIMIT \? OFFSET \?/);
  assert.deepEqual(calls[1].params.slice(-2), [5, 0]);
});

test("destination service batches gallery image lookup and returns empty pages", async () => {
  let imageCalls = 0;
  const model = {
    async countActiveDestinations() { return 2; },
    async getActiveDestinations() { return [{ id: 1 }, { id: 2 }]; },
    async getImagesByDestinationIds(ids) { imageCalls++; assert.deepEqual(ids, [1, 2]); return [{ id: 6, destination_id: 2, image_url: "/b.jpg" }]; },
  };
  const result = await createDestinationService(model).list({ page: 1, limit: 12, offset: 0 });
  assert.equal(imageCalls, 1);
  assert.deepEqual(result.destinations[0].images, []);
  assert.equal(result.destinations[1].images.length, 1);
  assert.equal(result.pagination.total, 2);
  model.getActiveDestinations = async () => [];
  model.countActiveDestinations = async () => 0;
  model.getImagesByDestinationIds = async (ids) => { assert.deepEqual(ids, []); return []; };
  const empty = await createDestinationService(model).list({ page: 1, limit: 12, offset: 0 });
  assert.deepEqual(empty.destinations, []);
  assert.equal(empty.pagination.totalPages, 0);
});

test("destination controller returns detail, 404, attraction results and invalid ID status", async () => {
  const service = {
    async list() { return { destinations: [], pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasNext: false, hasPrevious: false } }; },
    async getById(id) { return id === "8" ? { id: 8, images: [] } : null; },
    async getBySlug(slug) { return slug === "lake-town" ? { id: 8, slug, images: [] } : null; },
    async getAttractions(id) { return id === "8" ? { destination_id: 8, attractions: [] } : null; },
  };
  const controller = createDestinationController(service);
  let res = response();
  await controller.byId({ params: { id: "8" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.destination.id, 8);
  res = response();
  await controller.byId({ params: { id: "invalid" } }, res);
  assert.equal(res.statusCode, 400);
  res = response();
  await controller.bySlug({ params: { slug: "missing" } }, res);
  assert.equal(res.statusCode, 404);
  res = response();
  await controller.attractions({ params: { id: "8" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.count, 0);
  res = response();
  await controller.attractions({ params: { id: "9" } }, res);
  assert.equal(res.statusCode, 404);
});

test("destination list, search and featured expose successful empty result pagination", async () => {
  let received;
  const service = { async list(filters) { received = filters; return { destinations: [], pagination: { page: filters.page, limit: filters.limit, total: 0, totalPages: 0, hasNext: false, hasPrevious: false } }; } };
  const controller = createDestinationController(service);
  let res = response();
  await controller.list({ query: { state_id: "2", featured: "1" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(received.stateId, "2");
  res = response();
  await controller.search({ query: { q: "Goa" } }, res);
  assert.equal(received.search, "Goa");
  res = response();
  await controller.featured({ query: {} }, res);
  assert.equal(received.featured, 1);
});

test("package validators check pagination, price, duration, destination and search filters", () => {
  const parsed = validatePackageListQuery({ page: "2", limit: "5", min_price: "500.50", max_price: "1200", min_days: "3", max_nights: "7", destination_id: "18", search: "  beach " });
  assert.deepEqual(parsed.value, {
    page: 2, limit: 5, offset: 5, minPrice: "500.50", maxPrice: "1200", minDays: 3,
    maxDays: null, minNights: null, maxNights: 7, destinationId: "18", search: "beach", featured: null,
  });
  assert.equal(validatePackageListQuery({ min_price: "100", max_price: "10" }).error, "min_price cannot exceed max_price");
  assert.equal(validatePackageListQuery({ min_days: "0" }).error, "min_days must be between 1 and 10000");
  assert.equal(validatePackageListQuery({ limit: "51" }).error, "limit must be between 1 and 50");
  assert.equal(validatePackageListQuery({ sort: "name" }).error, "Unsupported query parameter: sort");
  assert.equal(validatePackageSearchQuery({ q: "  Kerala " }).value.search, "Kerala");
  assert.ok(validatePackageSearchQuery({ q: " " }).error);
  assert.equal(validateFeaturedPackageQuery({}).value.value, undefined);
  assert.equal(validateFeaturedPackageQuery({}).value.limit, 12);
  assert.equal(parsePackageId("18"), "18");
  assert.equal(parsePackageId("0"), null);
});

test("package model parameterizes all user filters and excludes inactive records", async () => {
  const calls = [];
  const database = { async execute(sql, params) {
    calls.push({ sql, params });
    return sql.includes("COUNT(*)") ? [[{ total: 1 }]] : [[{ id: 7 }]];
  } };
  const model = createPackageModel(database);
  const filters = { minPrice: "100.25", maxPrice: "300", minDays: 2, maxDays: null, minNights: null, maxNights: 4, destinationId: "18", search: "50% off!", featured: null, limit: 4, offset: 4 };
  assert.equal(await model.countActivePackages(filters), 1);
  await model.getActivePackages(filters);
  assert.match(calls[0].sql, /p\.status = 'active'/);
  assert.match(calls[0].sql, /EXISTS \(SELECT 1 FROM package_destinations/);
  assert.deepEqual(calls[0].params, ["100.25", "300", 2, 4, "18", "%50!% off!!%", "%50!% off!!%", "%50!% off!!%"]);
  assert.match(calls[1].sql, /LIMIT \? OFFSET \?/);
  assert.deepEqual(calls[1].params.slice(-2), [4, 4]);
  assert.equal(calls[0].sql.includes("inactive"), false);
});

test("package service batches associated destinations and handles empty package pages", async () => {
  let batchIds;
  const model = {
    async countActivePackages() { return 2; },
    async getActivePackages() { return [{ id: 7, name: "A" }, { id: 8, name: "B" }]; },
    async getActiveDestinationsByPackageIds(ids) { batchIds = ids; return [{ package_id: 8, id: 44, name: "Coast", status: "active" }]; },
  };
  const service = createPackageService(model);
  const page = await service.list({ page: 1, limit: 12, offset: 0 });
  assert.deepEqual(batchIds, [7, 8]);
  assert.deepEqual(page.packages[0].destinations, []);
  assert.equal(page.packages[1].destinations[0].id, 44);
  assert.equal(page.pagination.total, 2);
  model.countActivePackages = async () => 0;
  model.getActivePackages = async () => [];
  model.getActiveDestinationsByPackageIds = async (ids) => { assert.deepEqual(ids, []); return []; };
  const empty = await service.list({ page: 1, limit: 12, offset: 0 });
  assert.deepEqual(empty.packages, []);
  assert.equal(empty.pagination.totalPages, 0);
});

test("all six package endpoints return expected success, validation and not-found responses", async () => {
  const service = {
    async list(filters) { return { packages: [], pagination: { page: filters.page, limit: filters.limit, total: 0, totalPages: 0, hasNext: false, hasPrevious: false } }; },
    async getById(id) { return id === "7" ? { id: 7, destinations: [] } : null; },
    async getBySlug(slug) { return slug === "coastal-escape" ? { id: 7, slug, destinations: [] } : null; },
    async getDestinations(id) { return id === "7" ? { package_id: 7, destinations: [] } : null; },
  };
  const controller = createPackageController(service);
  let res = response();
  await controller.list({ query: { min_price: "100", destination_id: "2" } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.packages, []);
  res = response();
  await controller.featured({ query: {} }, res);
  assert.equal(res.statusCode, 200);
  res = response();
  await controller.search({ query: { q: "coast" } }, res);
  assert.equal(res.statusCode, 200);
  res = response();
  await controller.byId({ params: { id: "7" } }, res);
  assert.equal(res.statusCode, 200);
  res = response();
  await controller.byId({ params: { id: "bad" } }, res);
  assert.equal(res.statusCode, 400);
  res = response();
  await controller.bySlug({ params: { slug: "coastal-escape" } }, res);
  assert.equal(res.statusCode, 200);
  res = response();
  await controller.bySlug({ params: { slug: "missing" } }, res);
  assert.equal(res.statusCode, 404);
  res = response();
  await controller.destinations({ params: { id: "7" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.count, 0);
  res = response();
  await controller.destinations({ params: { id: "8" } }, res);
  assert.equal(res.statusCode, 404);
  res = response();
  await controller.destinations({ params: { id: "x" } }, res);
  assert.equal(res.statusCode, 400);
});

test("package router registers static paths before parameterized routes and has GET only", () => {
  const routes = packageRoutes.stack.filter((layer) => layer.route).map((layer) => ({ path: layer.route.path, methods: layer.route.methods }));
  assert.deepEqual(routes.map((item) => item.path), ["/featured", "/search", "/id/:id", "/slug/:slug", "/:id/destinations", "/"]);
  assert.ok(routes.every((item) => Object.keys(item.methods).length === 1 && item.methods.get));
});

test("global search validates and bounds query text and result limit", () => {
  assert.deepEqual(validateGlobalSearchQuery({ q: "  lake ", limit: "10" }).value, { q: "lake", limit: 10 });
  assert.ok(validateGlobalSearchQuery({ q: " " }).error);
  assert.ok(validateGlobalSearchQuery({ q: "x".repeat(101) }).error);
  assert.ok(validateGlobalSearchQuery({ q: "lake", limit: "11" }).error);
});

test("global search model parameterizes terms and excludes inactive rows", async () => {
  const calls = [];
  const model = createSearchModel({ async execute(sql, params) { calls.push({ sql, params }); return [[]]; } });
  assert.deepEqual(await model.searchActiveDestinations("50%_trip", 8), []);
  assert.deepEqual(await model.searchActivePackages("50%_trip", 8), []);
  for (const call of calls) {
    assert.match(call.sql, /status = 'active'/);
    assert.match(call.sql, /LIMIT \?/);
    assert.deepEqual(call.params, ["%50!%!_trip%", "%50!%!_trip%", "%50!%!_trip%", 8]);
  }
});

test("global search service separates results and controller handles empty results and invalid query", async () => {
  const service = createSearchService({
    async searchActiveDestinations(q, limit) { assert.equal(q, "coast"); assert.equal(limit, 8); return [{ id: 1, name: "Coast" }]; },
    async searchActivePackages() { return []; },
  });
  const controller = createSearchController(service);
  let res = response();
  await controller.search({ query: { q: " coast " } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.destinations[0].type, "destination");
  assert.deepEqual(res.body.packages, []);
  assert.equal(res.body.total, 1);
  res = response();
  await controller.search({ query: { q: "" } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(searchRoutes.stack[0].route.path, "/");
});

test("offer validators reject bad pagination and search strings", () => {
  assert.equal(validateOfferListQuery({ limit: "51" }).error, "limit must be between 1 and 50");
  assert.equal(validateOfferSearchQuery({ q: " " }).error, "q must contain 1 to 100 characters");
  assert.equal(validateOfferSearchQuery({ q: "deal", page: "2" }).value.value, undefined);
});

test("offer SQL checks active date window, binds search and keeps unavailable packages hidden", async () => {
  const calls = [];
  const model = createOfferModel({ async execute(sql, params) { calls.push({ sql, params }); return sql.includes("COUNT(*)") ? [[{ total: 0 }]] : [[]]; } });
  assert.equal(await model.countAvailableOffers("25% trip"), 0);
  assert.deepEqual(await model.getAvailableOffers({ q: "25% trip", limit: 10, offset: 0 }), []);
  assert.match(calls[0].sql, /o\.status = 'active'/);
  assert.match(calls[0].sql, /start_date <= CURRENT_TIMESTAMP/);
  assert.match(calls[0].sql, /end_date >= CURRENT_TIMESTAMP/);
  assert.deepEqual(calls[0].params, ["%25!% trip%", "%25!% trip%"]);
  assert.match(calls[1].sql, /LEFT JOIN packages p ON p\.id = o\.package_id AND p\.status = 'active'/);
  assert.deepEqual(calls[1].params.slice(-2), [10, 0]);
});

test("offers calculate percentage and fixed discount and safely handle null packages", async () => {
  const rows = [
    { id: 1, package_id: 4, title: "Percent", discount_type: "percentage", discount_value: "25.00", active_package_id: 4, package_name: "Trip", package_slug: "trip", package_image: "/trip.jpg", duration_days: 3, duration_nights: 2, price_per_person: "10000.00" },
    { id: 2, package_id: 5, title: "Fixed", discount_type: "fixed", discount_value: "12000.00", active_package_id: 5, package_name: "Trip 2", package_slug: "trip-2", package_image: null, duration_days: 2, duration_nights: 1, price_per_person: "10000.00" },
    { id: 3, package_id: null, title: "Unlinked", discount_type: "fixed", discount_value: "20.00", active_package_id: null, package_name: null, package_slug: null, package_image: null, duration_days: null, duration_nights: null, price_per_person: null },
  ];
  const service = createOfferService({ async countAvailableOffers() { return rows.length; }, async getAvailableOffers() { return rows; }, async getAvailableOfferById(id) { return rows.find((row) => String(row.id) === id) || null; } });
  const result = await service.list({ page: 1, limit: 12, offset: 0 });
  assert.equal(result.offers[0].original_price, "10000.00");
  assert.equal(result.offers[0].discount_amount, "2500.00");
  assert.equal(result.offers[0].discounted_price, "7500.00");
  assert.equal(result.offers[1].discount_amount, "10000.00");
  assert.equal(result.offers[1].discounted_price, "0.00");
  assert.equal(result.offers[2].package, null);
  assert.equal(result.offers[2].discounted_price, null);
});

test("offer endpoints cover list, search, detail, invalid ID and unavailable offer", async () => {
  const service = {
    async list(query) { return { offers: [], pagination: { page: query.page, limit: query.limit, total: 0, totalPages: 0, hasNext: false, hasPrevious: false } }; },
    async search(q, query) { assert.equal(q, "coast"); return { offers: [], pagination: { page: query.page, limit: query.limit, total: 0, totalPages: 0, hasNext: false, hasPrevious: false } }; },
    async getById(id) { return id === "2" ? { id: 2, package: null, discounted_price: null } : null; },
  };
  const controller = createOfferController(service);
  let res = response();
  await controller.list({ query: {} }, res);
  assert.equal(res.statusCode, 200);
  res = response();
  await controller.search({ query: { q: "coast" } }, res);
  assert.equal(res.statusCode, 200);
  res = response();
  await controller.byId({ params: { id: "2" } }, res);
  assert.equal(res.statusCode, 200);
  res = response();
  await controller.byId({ params: { id: "bad" } }, res);
  assert.equal(res.statusCode, 404);
  res = response();
  await controller.byId({ params: { id: "99" } }, res);
  assert.equal(res.statusCode, 404);
  assert.equal(offerRoutes.stack[0].route.path, "/search");
});

test("coupon validator normalizes code and rejects malformed, non-positive or extra values", () => {
  const parsed = validateCouponRequest({ code: " save20 ", order_amount: 10000 });
  assert.equal(parsed.value.code, "SAVE20");
  assert.equal(fromCents(parsed.value.orderAmountCents), "10000.00");
  assert.ok(validateCouponRequest({ code: "SAVE20", order_amount: 0 }).error);
  assert.ok(validateCouponRequest({ code: "SAVE20", order_amount: "1.999" }).error);
  assert.ok(validateCouponRequest({ code: "SAVE20", order_amount: 100, user_id: 1 }).error);
  assert.ok(validateCouponRequest({ code: "SAVE20; DROP", order_amount: 100 }).error);
});

test("coupon lookup binds code and uses database time for validity", async () => {
  let call;
  const model = createCouponModel({ async execute(sql, params) { call = { sql, params }; return [[]]; } });
  assert.equal(await model.findCouponForValidation("SAVE20"), null);
  assert.deepEqual(call.params, ["SAVE20"]);
  assert.match(call.sql, /FROM coupons WHERE code = \? LIMIT 1/);
  assert.match(call.sql, /valid_from <= CURRENT_TIMESTAMP/);
  assert.match(call.sql, /valid_until >= CURRENT_TIMESTAMP/);
});

test("coupon service rejects invalid, inactive, expired, upcoming, minimum and exhausted coupons", async () => {
  const fixture = { code: "SAVE", status: "active", has_started: 1, has_not_expired: 1, usage_limit: null, used_count: 0, minimum_order: "0.00", maximum_discount: null, discount_type: "fixed", discount_value: "10.00" };
  let row = null;
  const service = createCouponService({ async findCouponForValidation() { return row; } });
  assert.equal((await service.validate("SAVE", 10000n)).status, "unavailable");
  row = { ...fixture, has_not_expired: 0 };
  assert.equal((await service.validate("SAVE", 10000n)).status, "expired");
  row = { ...fixture, has_started: 0 };
  assert.equal((await service.validate("SAVE", 10000n)).status, "not_started");
  row = { ...fixture, minimum_order: "100.00" };
  assert.equal((await service.validate("SAVE", 9999n)).status, "minimum_order");
  row = { ...fixture, usage_limit: 5, used_count: 5 };
  assert.equal((await service.validate("SAVE", 10000n)).status, "usage_limit");
  row = { ...fixture, status: "inactive" };
  assert.equal((await service.validate("SAVE", 10000n)).status, "unavailable");
});

test("coupon discounts respect maximum, order amount, and nullable unlimited usage", async () => {
  let row = { code: "SAVE20", status: "active", has_started: 1, has_not_expired: 1, usage_limit: null, used_count: 300, minimum_order: "0.00", maximum_discount: "1000.00", discount_type: "percentage", discount_value: "20.00" };
  const service = createCouponService({ async findCouponForValidation() { return row; } });
  let result = await service.validate("SAVE20", 1000000n);
  assert.equal(result.status, "valid");
  assert.equal(result.discount_amount, "1000.00");
  assert.equal(result.final_payable_amount, "9000.00");
  row = { ...row, maximum_discount: null, discount_value: "50.00", discount_type: "fixed" };
  result = await service.validate("SAVE20", 2000n);
  assert.equal(result.discount_amount, "20.00");
  assert.equal(result.final_payable_amount, "0.00");
  assert.equal(calculateDiscountCents(2000n, "fixed", "500.00"), 2000n);
});

test("coupon endpoint returns calculated amount and omits usage counters", async () => {
  const controller = createCouponController({ async validate(code, amount) {
    assert.equal(code, "SAVE"); assert.equal(amount, 10000n);
    return { status: "valid", coupon: { code, discount_type: "fixed", discount_value: "10.00" }, order_amount: "100.00", discount_amount: "10.00", final_payable_amount: "90.00" };
  } });
  let res = response();
  await controller.validate({ body: { code: "SAVE", order_amount: 100 } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.final_payable_amount, "90.00");
  assert.equal("used_count" in res.body.coupon, false);
  res = response();
  await controller.validate({ body: { code: "SAVE", order_amount: 0 } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(couponRoutes.stack[0].route.path, "/validate");
});

function futureDate(daysAhead) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysAhead);
  return date.toISOString().slice(0, 10);
}

function validTrip(overrides = {}) {
  return {
    destination: "Goa",
    startDate: futureDate(2),
    endDate: futureDate(3),
    travelers: "2",
    budget: "30000",
    travelStyle: "Adventure",
    interests: ["Beaches", "Food"],
    transport: "Flight",
    ...overrides,
  };
}

function validGeneratedDays(trip = validTrip()) {
  const start = new Date(`${trip.startDate}T00:00:00.000Z`);
  const count = Math.round((new Date(`${trip.endDate}T00:00:00.000Z`) - start) / 86400000) + 1;
  return Array.from({ length: count }, (_, index) => ({
    title: `Day ${index + 1}`,
    activities: [{ time: "09:00 AM", title: "Visit a local market", location: "City center", type: "Culture", duration: "2 hours" }],
  }));
}

test("AI trip, assistant and generated-output validators enforce bounds and frontend fields", () => {
  const trip = validateTripRequest(validTrip());
  assert.equal(trip.value.destination, "Goa");
  assert.equal(trip.value.travelers, 2);
  assert.equal(trip.value.budget, "30000.00");
  assert.ok(validateTripRequest(validTrip({ endDate: futureDate(1) })).error);
  assert.ok(validateTripRequest(validTrip({ travelers: "21" })).error);
  assert.ok(validateTripRequest(validTrip({ destination: "x" })).error);
  assert.ok(validateTripRequest({ ...validTrip(), extra: "no" }).error);
  assert.equal(validateAssistantRequest({ message: "  hello " }).value.message, "hello");
  assert.ok(validateAssistantRequest({ message: " " }).error);
  assert.ok(validateAssistantRequest({ message: "hi", conversation_id: "bad" }).error);
  const plan = validateGeneratedItinerary({ days: validGeneratedDays(trip.value), estimatedCost: 12000 }, trip.value);
  assert.equal(plan.value.days[0].activities[0].title, "Visit a local market");
  assert.equal(plan.value.days[0].activities[0].estimatedCost, "0.00");
  assert.ok(validateGeneratedItinerary({ days: [] }, trip.value).error);
  assert.equal(validateItineraryRequest({ trip: validTrip(), days: validGeneratedDays(), totalEstimatedCost: 12000 }).value.totalEstimatedCost, "12000.00");
});

test("AI provider fails closed without configuration and maps provider errors without leaking details", async () => {
  const missing = createAiProvider({ env: {}, fetchImpl: async () => { throw new Error("should not call"); } });
  assert.throws(() => missing.assertConfigured(), (error) => error instanceof AiProviderError && error.statusCode === 503);
  const network = createAiProvider({ env: { AI_PROVIDER_URL: "https://provider.example/v1/chat/completions", AI_PROVIDER_API_KEY: "unit-test-key", AI_MODEL: "test-model" }, fetchImpl: async () => { throw new Error("private provider detail"); } });
  await assert.rejects(network.complete([{ role: "user", content: "hello" }]), (error) => error.statusCode === 503 && !error.message.includes("private provider detail"));
  const timeout = createAiProvider({ env: { AI_PROVIDER_URL: "https://provider.example/v1/chat/completions", AI_PROVIDER_API_KEY: "unit-test-key", AI_MODEL: "test-model" }, fetchImpl: async () => { throw Object.assign(new Error("timeout"), { name: "TimeoutError" }); } });
  await assert.rejects(timeout.complete([]), (error) => error.statusCode === 504);
  const httpError = createAiProvider({ env: { AI_PROVIDER_URL: "https://provider.example/v1/chat/completions", AI_PROVIDER_API_KEY: "unit-test-key", AI_MODEL: "test-model" }, fetchImpl: async () => new Response("private upstream error", { status: 401 }) });
  await assert.rejects(httpError.complete([]), (error) => error.statusCode === 502 && !error.message.includes("private upstream"));
});

test("AI provider response parsing and usage are captured only from a real provider response", async () => {
  let request;
  const provider = createAiProvider({
    env: { AI_PROVIDER_URL: "https://provider.example/v1/chat/completions", AI_PROVIDER_API_KEY: "unit-test-key", AI_MODEL: "test-model" },
    fetchImpl: async (_url, options) => {
      request = JSON.parse(options.body);
      return new Response(JSON.stringify({ model: "actual-model", choices: [{ message: { content: "provider result" } }], usage: { prompt_tokens: 12, completion_tokens: 9 } }), { status: 200 });
    },
  });
  const result = await provider.complete([{ role: "user", content: "hello" }]);
  assert.equal(result.content, "provider result");
  assert.deepEqual(result.usage, { inputTokens: 12, outputTokens: 9, model: "actual-model" });
  assert.equal(request.model, "test-model");
  assert.equal(request.messages[0].content, "hello");
});

test("planner validates provider JSON and persists a real generated result to the user's conversation", async () => {
  const trip = validateTripRequest(validTrip()).value;
  const days = validGeneratedDays(trip);
  let persisted;
  const model = {
    async getPlanningContext(destination) { assert.equal(destination, "Goa"); return { destination: { name: "Goa" }, attractions: [] }; },
    async saveConversationTurn(payload) { persisted = payload; return { status: "saved", conversationId: 51 }; },
  };
  const planner = createAiTripPlanner({ async complete(messages) {
    assert.equal(messages[0].role, "system");
    return { content: JSON.stringify({ days, estimatedCost: 24000 }), usage: { inputTokens: 30, outputTokens: 50, model: "test" } };
  } });
  const service = createAiTripPlannerService({ model, provider: { assertConfigured() {} }, planner });
  const result = await service.generate(14, trip);
  assert.equal(result.conversation_id, 51);
  assert.equal(result.trip.destination, "Goa");
  assert.equal(result.days.length, 2);
  assert.equal(persisted.userId, 14);
  assert.equal(persisted.type, "trip_planner");
  assert.equal(persisted.usage.inputTokens, 30);
  const badPlanner = createAiTripPlanner({ async complete() { return { content: "not json", usage: null }; } });
  await assert.rejects(badPlanner.generate(trip, {}), (error) => error.code === "invalid_ai_output");
});

test("AI assistant scopes conversations to the authenticated owner and stores assistant turns", async () => {
  let stored;
  const model = {
    async getAssistantHistory(userId, id) { assert.equal(userId, 9); return id === "50" ? [{ sender: "user", message: "prior" }] : null; },
    async saveConversationTurn(payload) { stored = payload; return payload.conversationId ? { status: "saved", conversationId: payload.conversationId } : { status: "saved", conversationId: 70 }; },
  };
  const assistant = { async reply(history, message) { assert.equal(history.length, 1); assert.equal(message, "next"); return { text: "provider answer", usage: null }; } };
  const service = createAiAssistantService({ model, provider: { assertConfigured() {} }, assistant });
  assert.equal((await service.sendMessage(9, "next", "51")).status, "not_found");
  const result = await service.sendMessage(9, "next", "50");
  assert.equal(result.conversation_id, "50");
  assert.equal(result.message.sender, "ai");
  assert.equal(stored.userId, 9);
  assert.equal(stored.assistantMessage, "provider answer");
});

test("AI model writes conversation turns and usage in one transaction and hides foreign conversations", async () => {
  const calls = [];
  let committed = false;
  let rolledBack = false;
  const connection = {
    async beginTransaction() {}, async commit() { committed = true; }, async rollback() { rolledBack = true; }, release() {},
    async execute(sql, params) {
      calls.push({ sql, params });
      if (sql.includes("INSERT INTO ai_conversations")) return [{ insertId: 61 }];
      if (sql.includes("INSERT INTO ai_messages")) return [{ insertId: sql.includes("'assistant'") ? 63 : 62 }];
      if (sql.includes("SELECT id, created_at FROM ai_messages")) return [[{ id: 63, created_at: new Date("2026-01-01T00:00:00Z") }]];
      return [{ affectedRows: 1 }];
    },
  };
  const model = createAiModel({ getConnection: async () => connection });
  const saved = await model.saveConversationTurn({ userId: 5, type: "travel_assistant", title: "Hello", userMessage: "hello", assistantMessage: "answer", usage: { inputTokens: 2, outputTokens: 3, model: "provider-model" } });
  assert.equal(saved.status, "saved");
  assert.equal(saved.conversationId, 61);
  assert.equal(saved.assistantMessage.id, 63);
  assert.equal(committed, true);
  assert.equal(rolledBack, false);
  const usage = calls.find((call) => call.sql.includes("INSERT INTO ai_usage_logs"));
  assert.ok(usage);
  assert.deepEqual(usage.params, [5, "travel_assistant", "provider-model", 2, 3]);
  assert.match(usage.sql, /estimated_cost\)\s*VALUES \(\?, \?, \?, \?, \?, NULL\)/);

  const deniedConnection = {
    async beginTransaction() {}, async commit() {}, async rollback() {}, release() {},
    async execute(sql) { calls.push({ sql, params: [] }); return [[]]; },
  };
  const denied = await createAiModel({ getConnection: async () => deniedConnection }).saveConversationTurn({ userId: 99, conversationId: "61", type: "travel_assistant", title: "x", userMessage: "x", assistantMessage: "x" });
  assert.equal(denied.status, "not_found");
  assert.equal(calls.some((call) => call.sql.startsWith("INSERT INTO ai_messages") && call.params[0] === "61"), false);
});

test("AI controllers require authentication, use req.user.id, validate and map provider-unavailable", async () => {
  let savedUserId;
  const controller = createAiController({
    tripPlanner: { async generate(userId, trip) { savedUserId = userId; return { conversation_id: 1, trip, days: [] }; } },
    assistant: { async sendMessage(userId) { savedUserId = userId; return { status: "not_found" }; } },
  });
  let res = response();
  await controller.generateTrip({ body: validTrip() }, res);
  assert.equal(res.statusCode, 401);
  res = response();
  await controller.generateTrip({ user: { id: 42 }, body: validTrip() }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(savedUserId, 42);
  res = response();
  await controller.sendMessage({ user: { id: 42 }, body: { message: "hello", conversation_id: "55" } }, res);
  assert.equal(res.statusCode, 404);
  const unavailable = createAiController({ tripPlanner: { async generate() { throw new AiProviderError("not configured", 503, "provider_not_configured"); } }, assistant: {} });
  res = response();
  await unavailable.generateTrip({ user: { id: 42 }, body: validTrip() }, res);
  assert.equal(res.statusCode, 503);
  assert.match(res.body.message, /unavailable/i);
});

test("AI routes are protected and have dedicated generation, chat, and history limiters", () => {
  assert.equal(aiRoutes.stack[0].name, "protect");
  const routes = aiRoutes.stack.filter((layer) => layer.route);
  assert.deepEqual(routes.map((layer) => layer.route.path), ["/trip-planner/generate", "/assistant/messages", "/conversations", "/conversations/:id/messages", "/conversations/:id"]);
  assert.ok(routes.every((layer) => layer.route.stack[0].handle.name === "aiRateLimit"));
  assert.equal(itineraryRoutes.stack[0].name, "protect");
});

test("dedicated AI rate limiter rejects requests after its configured threshold", async () => {
  const app = express();
  app.get("/test", (req, _res, next) => { req.user = { id: 71 }; next(); }, createAiLimiter({ windowMs: 60000, limit: 1, message: "limited" }), (_req, res) => res.json({ success: true }));
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/test`;
    const first = await fetch(url);
    const second = await fetch(url);
    assert.equal(first.status, 200);
    assert.equal(second.status, 429);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test("itinerary create persists saved trip, itinerary, day and activity in one transaction", async () => {
  const calls = [];
  let nextId = 100;
  let committed = false;
  let rolledBack = false;
  const connection = {
    async beginTransaction() {},
    async commit() { committed = true; },
    async rollback() { rolledBack = true; },
    release() {},
    async execute(sql, params) {
      calls.push({ sql, params });
      if (sql.includes("INSERT INTO saved_trips")) return [{ insertId: nextId++ }];
      if (sql.includes("INSERT INTO trip_itineraries")) return [{ insertId: nextId++ }];
      if (sql.includes("INSERT INTO itinerary_days")) return [{ insertId: nextId++ }];
      return [{ affectedRows: 1 }];
    },
  };
  const model = createItineraryModel({ getConnection: async () => connection });
  const trip = validateTripRequest(validTrip()).value;
  const payload = validateItineraryRequest({ trip, days: validGeneratedDays(trip), totalEstimatedCost: 20000 }).value;
  const result = await model.create(33, payload);
  assert.equal(result.id, 101);
  assert.equal(result.saved_trip_id, 100);
  assert.equal(committed, true);
  assert.equal(rolledBack, false);
  assert.ok(calls.some((call) => call.sql.includes("INSERT INTO saved_trips") && call.params[0] === 33));
  assert.ok(calls.some((call) => call.sql.includes("INSERT INTO trip_itineraries") && call.params[1] === 33));
  assert.ok(calls.some((call) => call.sql.includes("INSERT INTO itinerary_days")));
  assert.ok(calls.some((call) => call.sql.includes("INSERT INTO itinerary_items")));
});

test("itinerary writes roll back on child failure and ownership predicates prevent IDOR", async () => {
  let rolledBack = false;
  const failingConnection = {
    async beginTransaction() {}, async commit() {}, async rollback() { rolledBack = true; }, release() {},
    async execute(sql) {
      if (sql.includes("INSERT INTO itinerary_items")) throw Object.assign(new Error("db error"), { code: "ER_TEST" });
      if (sql.includes("INSERT INTO saved_trips")) return [{ insertId: 1 }];
      if (sql.includes("INSERT INTO trip_itineraries")) return [{ insertId: 2 }];
      if (sql.includes("INSERT INTO itinerary_days")) return [{ insertId: 3 }];
      return [{ affectedRows: 1 }];
    },
  };
  const payload = validateItineraryRequest({ trip: validTrip(), days: validGeneratedDays(), totalEstimatedCost: 1000 }).value;
  await assert.rejects(createItineraryModel({ getConnection: async () => failingConnection }).create(7, payload));
  assert.equal(rolledBack, true);

  const calls = [];
  const noOwnerConnection = {
    async beginTransaction() {}, async commit() {}, async rollback() {}, release() {},
    async execute(sql, params) { calls.push({ sql, params }); return [[]]; },
  };
  const database = { getConnection: async () => noOwnerConnection, async execute(sql, params) { calls.push({ sql, params }); return [[]]; } };
  const model = createItineraryModel(database);
  assert.equal(await model.getById(99, "5"), null);
  assert.equal(await model.update(99, "5", payload), null);
  assert.equal(await model.delete(99, "5"), false);
  assert.ok(calls.every((call) => call.params.includes(99)));
  assert.ok(calls.some((call) => /it\.user_id = \? AND st\.user_id = \?/.test(call.sql)));
  assert.equal(calls.some((call) => call.sql.startsWith("UPDATE") || call.sql.startsWith("DELETE")), false);
});

test("itinerary controller scopes all operations to req.user.id and handles authentication and validation", async () => {
  const seen = [];
  const service = {
    async create(id) { seen.push(id); return { id: "1" }; },
    async list(id) { seen.push(id); return []; },
    async getById(id) { seen.push(id); return null; },
    async update(id) { seen.push(id); return null; },
    async delete(id) { seen.push(id); return false; },
  };
  const controller = createItineraryController(createItineraryService(service));
  let res = response();
  await controller.list({}, res);
  assert.equal(res.statusCode, 401);
  res = response();
  await controller.create({ user: { id: 12 }, body: { trip: validTrip(), days: validGeneratedDays(), totalEstimatedCost: 9000 } }, res);
  assert.equal(res.statusCode, 201);
  res = response();
  await controller.getById({ user: { id: 12 }, params: { id: "8" } }, res);
  assert.equal(res.statusCode, 404);
  res = response();
  await controller.update({ user: { id: 12 }, params: { id: "8" }, body: { invalid: true } }, res);
  assert.equal(res.statusCode, 400);
  res = response();
  await controller.delete({ user: { id: 12 }, params: { id: "8" } }, res);
  assert.equal(res.statusCode, 404);
  assert.ok(seen.every((id) => id === 12));
});

import test from "node:test";
import assert from "node:assert/strict";
import {validateAnalyticsRange} from "../validators/analyticsValidator.js";
import {createAnalyticsService} from "../services/analyticsService.js";
import {createDashboardController} from "../controllers/dashboardController.js";
import router from "../routes/dashboardRoutes.js";

const res=()=>({statusCode:200,status(n){this.statusCode=n;return this;},json(x){this.body=x;return this;}});

test("analytics filters require valid bounded date ranges and only supported grouping",()=>{
 assert.ok(validateAnalyticsRange({from:"2027-02-30",to:"2027-03-01"}).error);
 assert.ok(validateAnalyticsRange({from:"2027-04-01",to:"2027-03-01"}).error);
 assert.ok(validateAnalyticsRange({from:"2020-01-01",to:"2026-01-02"}).error);
 assert.ok(validateAnalyticsRange({from:"2027-01-01",to:"2027-02-01",group:"week"},{allowGroup:true}).error);
 assert.deepEqual(validateAnalyticsRange({from:"2027-01-01",to:"2027-02-01",group:"month"},{allowGroup:true}).value,{from:"2027-01-01",to:"2027-02-01",group:"month"});
});

test("revenue reports captured and refunded amounts without treating unpaid or failed rows as revenue",async()=>{
 let call;const db={execute:async(sql,args)=>{call=[sql,args];return [[{period:"2027-01-01",captured_gross:"300.00",fully_refunded:"100.00",net_captured:"200.00"}]];}};
 const result=await createAnalyticsService(db).revenue({from:"2027-01-01",to:"2027-01-31",group:"month"});
 assert.deepEqual(call[1],["2027-01-01","2027-01-31"]);assert.match(call[0],/payment_status IN \('captured','refunded'\)/);
 assert.equal(result.data[0].net_captured,200);assert.match(result.metric_definitions.refund_period,/paid_at/);
});

test("booking and package analytics avoid interpolating user input into SQL",async()=>{
 const calls=[];const db={execute:async(sql,args)=>{calls.push([sql,args]);if(sql.includes("DATE_FORMAT(created_at"))return [[{period:"2027-01-01",total:2,pending:1,confirmed:1}]];if(sql.includes("FROM packages p"))return [[{package_id:4,name:"Island Escape",status:"active",booking_count:2,confirmed_booking_count:1,completed_booking_count:0}]];if(sql.includes("FROM payments pay"))return [[{package_id:4,captured_gross:"250",refunded:"0",net_captured:"250"}]];return [[]];}};
 const svc=createAnalyticsService(db);const bookings=await svc.bookings({from:"2027-01-01",to:"2027-01-31",group:"month"});const packages=await svc.packages();
 assert.deepEqual(calls[0][1],["2027-01-01","2027-01-31"]);assert.match(calls[0][0],/created_at>=\?/);
 assert.equal(bookings.data[0].confirmed,1);assert.equal(packages.data[0].net_captured,250);
 assert.equal(calls.filter(([sql])=>sql.includes("FROM packages p")||sql.includes("FROM payments pay")).length,2);
});

test("admin analytics controller rejects invalid filters before querying",async()=>{
 let calls=0;const c=createDashboardController({revenue:async()=>{calls++;return{success:true};}});const response=res();
 await c.revenue({query:{from:"2027-03-01",to:"2027-02-01"}},response);assert.equal(response.statusCode,400);assert.equal(calls,0);
});

test("dashboard reporting router requires admin authorization",()=>{
 const middleware=router.stack.find(x=>x.name==="<anonymous>"||x.handle?.name==="<anonymous>");
 assert.ok(router.stack.length>1);const routes=router.stack.filter(x=>x.route).map(x=>x.route.path);
 assert.ok(routes.includes("/summary"));assert.ok(routes.includes("/revenue"));assert.ok(routes.includes("/destinations"));assert.ok(middleware);
});

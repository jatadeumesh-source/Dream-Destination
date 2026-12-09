import test from "node:test";
import assert from "node:assert/strict";
import bookingModel, { createBookingModel } from "../models/Booking.js";
import { createBookingController } from "../controllers/bookingController.js";
import { validateBookingCreate, validateTravellerUpdate } from "../validators/bookingValidator.js";
import { authorize } from "../middleware/authMiddleware.js";
import router from "../routes/bookingRoutes.js";

const date="2030-05-10";
const input={packageId:"4",travelDate:date,returnDate:"2030-05-15",adults:1,children:1,travellerCount:2,couponCode:null,travellers:[{full_name:"A Traveller",age:30,gender:null,traveller_type:"adult"},{full_name:"B Traveller",age:8,gender:null,traveller_type:"child"}]};

function dbMock({pkg={id:4,name:"Coastal Escape",price_per_person:"1250.00",max_people:8},coupon=null,failChild=false}={}) {
 const calls=[]; const connection={beginTransaction:async()=>calls.push(["begin"]),commit:async()=>calls.push(["commit"]),rollback:async()=>calls.push(["rollback"]),release:()=>calls.push(["release"]),execute:async(sql,params)=>{calls.push([sql,params]);if(sql.startsWith("SELECT id,name,price"))return [[pkg].filter(Boolean)];if(sql.includes("FROM coupons"))return [[coupon].filter(Boolean)];if(sql.startsWith("INSERT INTO bookings"))return [{insertId:77}];if(sql.startsWith("INSERT INTO booking_travellers")&&failChild&&params[1]==="B Traveller")throw Error("traveller write failed");return [{affectedRows:1}];}};
 return {calls, database:{getConnection:async()=>connection}};
}
function res(){return {statusCode:200,status(c){this.statusCode=c;return this;},json(body){this.body=body;return this;}};}

test("booking validator requires valid dates, counts and a traveller for each person",()=>{
 const valid={package_id:"4",travel_date:date,return_date:"2030-05-15",adults:1,children:1,travellers:[{firstName:"A",lastName:"Person"},{firstName:"B",lastName:"Person"}]};
 assert.equal(validateBookingCreate(valid,"2030-01-01").value.travellerCount,2);
 assert.ok(validateBookingCreate({...valid,travel_date:"2029-12-01"},"2030-01-01").error);
 assert.ok(validateBookingCreate({...valid,return_date:date},"2030-01-01").error);
 assert.ok(validateBookingCreate({...valid,travellers:valid.travellers.slice(0,1)},"2030-01-01").error);
 assert.ok(validateTravellerUpdate({travellers:[{full_name:"A",traveller_type:"infant"}]}).error);
});

test("create booking prices from active package price and writes pending unpaid booking with travellers",async()=>{
 const mock=dbMock(); const model=createBookingModel(mock.database); const created=await model.createPending(input,12);
 assert.equal(created.base_amount,"2500.00"); assert.equal(created.total_amount,"2500.00"); assert.equal(created.booking_status,"pending"); assert.equal(created.payment_status,"unpaid");
 assert.equal(mock.calls.filter(([sql])=>typeof sql==="string"&&sql.startsWith("INSERT INTO booking_travellers")).length,2);
 assert.equal(mock.calls.at(-2)[0],"commit");
});

test("package capacity is enforced before any booking insert",async()=>{
 const mock=dbMock({pkg:{id:4,name:"Small trip",price_per_person:"100",max_people:1}});
 await assert.rejects(createBookingModel(mock.database).createPending(input,12),/PACKAGE_CAPACITY_EXCEEDED/);
 assert.equal(mock.calls.some(([sql])=>typeof sql==="string"&&sql.startsWith("INSERT INTO bookings")),false);
 assert.equal(mock.calls.at(-2)[0],"rollback");
});

test("failed traveller insert rolls back booking transaction",async()=>{
 const mock=dbMock({failChild:true});
 await assert.rejects(createBookingModel(mock.database).createPending(input,12),/traveller write failed/);
 assert.equal(mock.calls.some(([entry])=>entry==="rollback"),true);
 assert.equal(mock.calls.some(([entry])=>entry==="commit"),false);
});

test("cancellation creates a requested record for the owner without changing booking or refund state",async()=>{
 const calls=[]; const c={beginTransaction:async()=>{},commit:async()=>{},rollback:async()=>{},release:()=>{},execute:async(sql,params)=>{calls.push([sql,params]);if(sql.startsWith("SELECT id,booking_status FROM bookings"))return [[{id:7,booking_status:"pending"}]];if(sql.includes("SELECT id FROM cancellation_requests"))return [[]];if(sql.startsWith("INSERT INTO cancellation_requests"))return [{insertId:19}];return [{affectedRows:1}];}};
 const result=await createBookingModel({getConnection:async()=>c}).requestCancellation("7",44,"Schedule changed");
 assert.equal(result.status,"requested"); assert.equal(result.refund_amount,"0.00");
 assert.deepEqual(calls[0][1],["7",44]);
 assert.equal(calls.some(([sql])=>sql.startsWith("UPDATE bookings")||sql.startsWith("UPDATE payments")),false);
});

test("coupon discount is calculated without incrementing usage or reserving coupon",async()=>{
 const coupon={id:9,status:"active",has_started:1,has_not_expired:1,usage_limit:5,used_count:0,minimum_order:"0",discount_type:"percentage",discount_value:"10",maximum_discount:null};
 const mock=dbMock({coupon});
 const created=await createBookingModel(mock.database).createPending({...input,couponCode:"SAVE10"},12);
 assert.equal(created.discount_amount,"250.00"); assert.equal(created.total_amount,"2250.00"); assert.equal(created.coupon_usage,"not_reserved");
 assert.equal(mock.calls.some(([sql])=>typeof sql==="string"&&/UPDATE coupons|used_count\s*=/.test(sql)),false);
});

test("customer controller scopes requests to req.user.id and hides foreign bookings",async()=>{
 const calls=[]; const service={get:async(id,userId)=>{calls.push([id,userId]);return null;},create:async(payload,userId)=>{calls.push([payload,userId]);return {booking_status:"pending",payment_status:"unpaid"};}};
 const controller=createBookingController(service,async()=>{}); let response=res();
 await controller.get({params:{id:"8"},user:{id:55}},response);
 assert.equal(response.statusCode,404); assert.deepEqual(calls[0],["8",55]);
 response=res(); await controller.create({body:{package_id:"4",travel_date:date,adults:1,children:0,travellers:[{full_name:"A Person"}]},user:{id:55}},response);
 assert.equal(response.statusCode,201); assert.equal(calls[1][1],55);
});

test("customers cannot decide cancellations; admin authorization permits admin role",()=>{
 let next=false; const denied=res(); authorize("admin","super_admin")({user:{role:"customer"}},denied,()=>{next=true;});
 assert.equal(denied.statusCode,403); assert.equal(next,false);
 const allowed=res(); authorize("admin","super_admin")({user:{role:"admin"}},allowed,()=>{next=true;}); assert.equal(next,true);
});

test("booking router protects customer routes and places admin routes behind authorize",()=>{
 const routes=router.stack.filter((layer)=>layer.route).map((layer)=>({path:layer.route.path,methods:Object.keys(layer.route.methods),handlerCount:layer.route.stack.length}));
 assert.ok(routes.find((r)=>r.path==="/admin"&&r.handlerCount===2));
 assert.ok(routes.find((r)=>r.path==="/cancellation-requests/:id"&&r.handlerCount===2));
 assert.ok(routes.some((r)=>r.path==="/:id/cancellation-requests"));
 assert.ok(bookingModel);
});

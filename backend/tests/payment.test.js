import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { paiseFromRupees, createRazorpayService } from "../payments/razorpayService.js";
import { verifyCheckoutSignature, verifyWebhookSignature } from "../payments/paymentVerification.js";
import { validateOrderBody, validateVerifyBody, validateRefundBody, validatePagination } from "../validators/paymentValidator.js";
import { createPaymentService } from "../services/paymentService.js";
import { createPaymentController } from "../controllers/paymentController.js";
import paymentRoutes from "../routes/paymentRoutes.js";
import { authorize } from "../middleware/authMiddleware.js";
import { createPaymentModel } from "../models/Payment.js";

const secret="unit-test-secret-never-a-real-key";
const harness=()=>({statusCode:200,status(c){this.statusCode=c;return this;},json(v){this.body=v;return this;}});

test("rupees convert to exact paise and reject invalid amounts",()=>{
 assert.equal(paiseFromRupees("1234.56"),123456);assert.equal(paiseFromRupees("1"),100);
 assert.throws(()=>paiseFromRupees("1.999"),/INVALID_AMOUNT/);assert.throws(()=>paiseFromRupees("0.50"),/INVALID_AMOUNT/);assert.throws(()=>paiseFromRupees("1e3"),/INVALID_AMOUNT/);
});

test("checkout HMAC signature verification uses constant-time comparison and rejects tampering",()=>{
 const sig=createHmac("sha256",secret).update("order_123|pay_123").digest("hex");assert.equal(verifyCheckoutSignature("order_123","pay_123",sig,secret),true);assert.equal(verifyCheckoutSignature("order_123","pay_other",sig,secret),false);
});

test("webhook signature is verified against exact raw bytes",()=>{
 const raw=Buffer.from('{ "event" : "payment.captured" }');const sig=createHmac("sha256",secret).update(raw).digest("hex");assert.equal(verifyWebhookSignature(raw,sig,secret),true);assert.equal(verifyWebhookSignature(Buffer.from('{"event":"payment.captured"}'),sig,secret),false);assert.equal(verifyWebhookSignature(JSON.stringify({event:"payment.captured"}),sig,secret),false);
});

test("payment validators whitelist fields, IDs and paginated filters",()=>{
 assert.deepEqual(validateOrderBody({booking_id:"77"}).value,{bookingId:"77"});assert.deepEqual(validateOrderBody({booking_id:77}).value,{bookingId:"77"});assert.ok(validateOrderBody({booking_id:"77",amount:1}).error);
 assert.ok(validateVerifyBody({razorpay_order_id:"order_123456",razorpay_payment_id:"pay_123456",razorpay_signature:"a".repeat(64)}).value);
 assert.ok(validateVerifyBody({razorpay_order_id:"order_123456",razorpay_payment_id:"pay_123456",razorpay_signature:"x"}).error);
 assert.ok(validateRefundBody({amount:1}).error);assert.ok(validateRefundBody(undefined).value);assert.ok(validatePagination({page:"1",limit:"10"}).value);assert.ok(validatePagination({page:"1",payment_status:"captured"}).error);assert.ok(validatePagination({page:"1",payment_status:"captured"},{admin:true}).value);
});

test("Razorpay orders use server amount, INR and safe reference notes",async()=>{
 let request;const gateway=createRazorpayService({env:{RAZORPAY_KEY_ID:"rzp_test_public",RAZORPAY_KEY_SECRET:secret,RAZORPAY_API_BASE_URL:"https://gateway.test/v1"},fetchImpl:async(url,options)=>{request={url:String(url),options};return{ok:true,json:async()=>({id:"order_123456",amount:5000,currency:"INR",status:"created"})};}});
 const order=await gateway.createOrder({amountPaise:5000,bookingCode:"DDABC123456789",bookingId:77});assert.equal(order.id,"order_123456");assert.equal(JSON.parse(request.options.body).amount,5000);assert.equal(JSON.parse(request.options.body).currency,"INR");assert.equal(JSON.parse(request.options.body).notes.booking_id,"77");assert.equal(request.options.headers.authorization.startsWith("Basic "),true);
});

test("missing Razorpay credentials fail closed without fetch",async()=>{
 let called=false;const gateway=createRazorpayService({env:{},fetchImpl:async()=>{called=true;}});await assert.rejects(gateway.createOrder({amountPaise:100,bookingCode:"DDABC123",bookingId:1}),/RAZORPAY_NOT_CONFIGURED/);assert.equal(called,false);
});

test("live-mode key IDs are rejected so this module cannot activate production payments",async()=>{
 let called=false;const gateway=createRazorpayService({env:{RAZORPAY_KEY_ID:"rzp_live_never-use",RAZORPAY_KEY_SECRET:secret},fetchImpl:async()=>{called=true;}});await assert.rejects(gateway.createOrder({amountPaise:100,bookingCode:"DDABC123",bookingId:1}),/RAZORPAY_NOT_CONFIGURED/);assert.equal(called,false);
});

test("order creation derives ownership and amount through model; client cannot pass amount",async()=>{
 const calls=[];const model={createOrReuseOrder:async(input)=>{calls.push(input);return{order_id:"order_123456",amount_paise:2500,currency:"INR",booking_code:"DDABC123",payment_id:5,reused:true};}};
 const service=createPaymentService({model,gateway:{isConfigured:()=>true},env:{}});const result=await service.createOrder("77",42);assert.equal(calls[0].userId,42);assert.equal(calls[0].bookingId,"77");assert.equal(result.amount_paise,2500);
});

test("invalid checkout signature prevents provider lookup and capture",async()=>{
 let fetched=false;const service=createPaymentService({model:{getOwnedOrder:async()=>({gateway_order_id:"order_123456"}),capture:async()=>{throw Error("must not capture");}},gateway:{fetchPayment:async()=>{fetched=true;}},env:{RAZORPAY_KEY_SECRET:secret}});
 await assert.rejects(service.verify({orderId:"order_123456",paymentId:"pay_123456",signature:"0".repeat(64),userId:8}),/INVALID_SIGNATURE/);assert.equal(fetched,false);
});

test("only provider captured status invokes capture; authorization stays unconfirmed",async()=>{
 let captured=0,authorized=0;const model={getOwnedOrder:async()=>({id:3,gateway_order_id:"order_123456",amount:"50.00"}),capture:async()=>{captured++;return{captured:true,bookingConfirmed:true};},markAuthorized:async()=>{authorized++;return{status:"authorized"};}};
 const gateway={fetchPayment:async()=>({id:"pay_123456",order_id:"order_123456",amount:5000,currency:"INR",status:"authorized"})};const service=createPaymentService({model,gateway,env:{RAZORPAY_KEY_SECRET:secret}});const sig=createHmac("sha256",secret).update("order_123456|pay_123456").digest("hex");const result=await service.verify({orderId:"order_123456",paymentId:"pay_123456",signature:sig,userId:8});assert.equal(result.status,"authorized");assert.equal(captured,0);assert.equal(authorized,1);
});

test("captured provider state must match server order and amount",async()=>{
 const service=createPaymentService({model:{getOwnedOrder:async()=>({id:2,gateway_order_id:"order_123456",amount:"50.00"})},gateway:{fetchPayment:async()=>({id:"pay_123456",order_id:"order_other",amount:5000,currency:"INR",status:"captured"})},env:{RAZORPAY_KEY_SECRET:secret}});const sig=createHmac("sha256",secret).update("order_123456|pay_123456").digest("hex");await assert.rejects(service.verify({orderId:"order_123456",paymentId:"pay_123456",signature:sig,userId:1}),/PAYMENT_DETAILS_MISMATCH/);
});

test("verified capture sends best-effort notification once and preserves manual reconciliation wording",async()=>{
 const notifications=[];let already=false;const model={getOwnedOrder:async()=>({id:3,user_id:9,booking_code:"DDABC123456789",gateway_order_id:"order_123456",amount:"50.00"}),capture:async()=>({captured:true,alreadyProcessed:already,bookingConfirmed:false})};
 const gateway={fetchPayment:async()=>({id:"pay_123456",order_id:"order_123456",amount:5000,currency:"INR",status:"captured"})};const service=createPaymentService({model,gateway,env:{RAZORPAY_KEY_SECRET:secret},notify:async(v)=>notifications.push(v)});const sig=createHmac("sha256",secret).update("order_123456|pay_123456").digest("hex");
 await service.verify({orderId:"order_123456",paymentId:"pay_123456",signature:sig,userId:9});already=true;await service.verify({orderId:"order_123456",paymentId:"pay_123456",signature:sig,userId:9});
 assert.equal(notifications.length,1);assert.equal(notifications[0].userId,9);assert.match(notifications[0].message,/still needs review/);
});

test("webhook notification is emitted only for a newly processed event",async()=>{
 const notifications=[];let duplicate=false;const model={processWebhook:async()=>duplicate?{duplicate:true}:{duplicate:false,notification:{userId:7,title:"Payment received",message:"Verified",notificationType:"payment"}}};
 const gateway={fetchPayment:async()=>({id:"pay_123456",order_id:"order_123456",amount:100,currency:"INR",status:"captured"})};const service=createPaymentService({model,gateway,env:{RAZORPAY_WEBHOOK_SECRET:secret},notify:async(v)=>notifications.push(v)});
 const raw=Buffer.from(JSON.stringify({event:"payment.captured",payload:{payment:{entity:{id:"pay_123456",order_id:"order_123456",amount:100}}}}));const sig=createHmac("sha256",secret).update(raw).digest("hex");await service.webhook(raw,sig,"evt_1");duplicate=true;await service.webhook(raw,sig,"evt_1");
 assert.equal(notifications.length,1);assert.equal(notifications[0].userId,7);
});

test("webhook deduplication key uses event header and missing key falls back to raw-body hash",async()=>{
 const seen=[];const model={processWebhook:async(data)=>{seen.push(data);return{duplicate:false};}};const gateway={fetchPayment:async()=>({id:"pay_123456",order_id:"order_123456",amount:100,currency:"INR",status:"captured"})};const service=createPaymentService({model,gateway,env:{RAZORPAY_WEBHOOK_SECRET:secret}});
 const raw=Buffer.from(JSON.stringify({event:"payment.captured",payload:{payment:{entity:{id:"pay_123456",order_id:"order_123456",amount:100}}}}));const sig=createHmac("sha256",secret).update(raw).digest("hex");await service.webhook(raw,sig,"evt_123");await service.webhook(raw,sig,undefined);assert.equal(seen[0].eventId,"evt_123");assert.match(seen[1].eventId,/^fallback-[a-f0-9]{64}$/);
});

test("webhook signature rejection occurs before event persistence",async()=>{
 let processed=false;const service=createPaymentService({model:{processWebhook:async()=>{processed=true;}},gateway:{fetchPayment:async()=>({})},env:{RAZORPAY_WEBHOOK_SECRET:secret}});await assert.rejects(service.webhook(Buffer.from("{}"),"0".repeat(64),"evt_1"),/INVALID_WEBHOOK_SIGNATURE/);assert.equal(processed,false);
});

test("refund requires captured payment and an approved cancellation; idempotency key is stable",async()=>{
 let input;const service=createPaymentService({model:{refundContext:async()=>({payment_status:"captured",gateway_payment_id:"pay_123456",cancellation:{id:9,status:"approved"}}),completeRefund:async()=>true},gateway:{isConfigured:()=>true,refund:async(_id,opts)=>{input=opts;return{status:"pending",id:"rfnd_123456"};}},env:{}});const result=await service.refund(4);assert.equal(result.status,"pending");assert.equal(input.idempotencyKey,"refund-9");assert.equal(input.receipt,"cancel-9");
});

test("refund provider completion updates via model only after processed response",async()=>{
 let complete=0;const service=createPaymentService({model:{refundContext:async()=>({payment_status:"captured",gateway_payment_id:"pay_123456",cancellation:{id:5,status:"approved"}}),completeRefund:async()=>{complete++;return true;}},gateway:{isConfigured:()=>true,refund:async()=>({status:"processed",id:"rfnd_123456"})},env:{}});const out=await service.refund(3);assert.equal(out.status,"processed");assert.equal(complete,1);
});

test("refund is rejected for uncaptured payment or missing approved cancellation",async()=>{
 const service=createPaymentService({model:{refundContext:async()=>({payment_status:"authorized",cancellation:{id:1,status:"approved"}})},gateway:{isConfigured:()=>true},env:{}});await assert.rejects(service.refund(1),/PAYMENT_NOT_CAPTURED/);
});

test("controllers return controlled unavailable response and never echo secret",async()=>{
 const controller=createPaymentController({createOrder:async()=>{throw Error("RAZORPAY_NOT_CONFIGURED");}});const res=harness();await controller.createOrder({body:{booking_id:"1"},user:{id:1}},res);assert.equal(res.statusCode,503);assert.doesNotMatch(JSON.stringify(res.body),/secret/);
});

test("payment router separates customer and admin operations",()=>{
 const routes=paymentRoutes.stack.filter(x=>x.route).map(x=>({path:x.route.path,methods:Object.keys(x.route.methods),layers:x.route.stack.length}));assert.ok(routes.some(x=>x.path==="/admin"&&x.layers===2));assert.ok(routes.some(x=>x.path==="/:id/refunds"&&x.layers===3));assert.ok(routes.some(x=>x.path==="/orders"&&x.methods.includes("post")));
 let next=false;const denied=harness();authorize("admin","super_admin")({user:{role:"customer"}},denied,()=>{next=true;});assert.equal(denied.statusCode,403);assert.equal(next,false);
});

function fakeDatabase(execute){const connection={beginTransaction:async()=>{},commit:async()=>{connection.committed=true;},rollback:async()=>{connection.rolledBack=true;},release:()=>{},execute};return{connection,getConnection:async()=>connection,execute};}

test("payment model creates an order from locked owned booking total and persists atomically",async()=>{
 const calls=[];const db=fakeDatabase(async(sql,params)=>{calls.push({sql,params});if(sql.startsWith("SELECT id,user_id,booking_code"))return[[{id:77,user_id:9,booking_code:"DDABC123456789",total_amount:"125.50",base_amount:"150.00",discount_amount:"24.50",booking_status:"pending",payment_status:"unpaid",coupon_id:null}]];if(sql.startsWith("SELECT id FROM cancellation_requests"))return[[]];if(sql.startsWith("SELECT id,gateway_order_id"))return[[]];if(sql.startsWith("INSERT INTO payments"))return[{insertId:12}];return[{}];});let orderInput;const model=createPaymentModel(db);const result=await model.createOrReuseOrder({bookingId:"77",userId:9,razorpay:{createOrder:async(input)=>{orderInput=input;return{id:"order_123456",amount:12550,currency:"INR"};}}});assert.equal(result.payment_id,12);assert.equal(orderInput.amountPaise,12550);assert.equal(db.connection.committed,true);assert.equal(calls.find(x=>x.sql.startsWith("SELECT id,user_id,booking_code")).params[1],9);assert.deepEqual(calls.find(x=>x.sql.startsWith("INSERT INTO payments")).params,["77","order_123456","125.50"]);
});

test("payment model rejects foreign or ineligible bookings before contacting Razorpay",async()=>{
 let contacted=false;const db=fakeDatabase(async(sql)=>sql.startsWith("SELECT id,user_id,booking_code")?[[]]:[[]]);const model=createPaymentModel(db);await assert.rejects(model.createOrReuseOrder({bookingId:"77",userId:9,razorpay:{createOrder:async()=>{contacted=true;}}}),/BOOKING_NOT_FOUND/);assert.equal(contacted,false);assert.equal(db.connection.rolledBack,true);
});

test("a provider-paid prior order blocks creation of another order pending reconciliation",async()=>{
 let created=false;const db=fakeDatabase(async(sql)=>{if(sql.startsWith("SELECT id,user_id,booking_code"))return[[{id:77,user_id:9,booking_code:"DDABC123456789",total_amount:"125.50",base_amount:"125.50",discount_amount:"0.00",booking_status:"pending",payment_status:"unpaid",coupon_id:null}]];if(sql.startsWith("SELECT id FROM cancellation_requests"))return[[]];if(sql.startsWith("SELECT id,gateway_order_id"))return[[{id:3,gateway_order_id:"order_old123",amount:"125.50",currency:"INR",payment_status:"created"}]];return[[]];});const model=createPaymentModel(db);await assert.rejects(model.createOrReuseOrder({bookingId:"77",userId:9,razorpay:{fetchOrder:async()=>({status:"paid",amount:12550,currency:"INR"}),createOrder:async()=>{created=true;}}}),/PAYMENT_RECONCILIATION_REQUIRED/);assert.equal(created,false);assert.equal(db.connection.rolledBack,true);
});

test("verified capture consumes a coupon once and duplicate verification is idempotent",async()=>{
 let paymentStatus="created",bookingPayment="unpaid",couponUsage=0,confirmed=false;const db=fakeDatabase(async(sql,params)=>{
  if(sql.startsWith("SELECT p.id,p.booking_id"))return[[{id:3,booking_id:77,amount:"20.00",payment_status:paymentStatus,booking_status:confirmed?"confirmed":"pending",booking_payment_status:bookingPayment,coupon_id:4}]];
  if(sql.startsWith("SELECT id,booking_status,payment_status FROM bookings"))return[[{id:77,booking_status:confirmed?"confirmed":"pending",payment_status:bookingPayment}]];
  if(sql.startsWith("SELECT id FROM payments WHERE booking_id"))return[[]];
  if(sql.startsWith("SELECT id,status,usage_limit"))return[[{id:4,status:"active",usage_limit:3,used_count:couponUsage,has_started:1,has_not_expired:1}]];
  if(sql.startsWith("UPDATE coupons")){couponUsage++;return[{affectedRows:1}];}
  if(sql.startsWith("UPDATE payments SET gateway_payment_id")){paymentStatus="captured";return[{affectedRows:1}];}
  if(sql.startsWith("SELECT id FROM cancellation_requests"))return[[]];
  if(sql.startsWith("UPDATE bookings SET payment_status='paid'")){bookingPayment="paid";confirmed=Boolean(params[0]);return[{affectedRows:1}];}
  return[{}];
 });const model=createPaymentModel(db);const first=await model.capture({paymentId:3,paymentIdGateway:"pay_123456",amountPaise:2000});const second=await model.capture({paymentId:3,paymentIdGateway:"pay_123456",amountPaise:2000});assert.equal(first.bookingConfirmed,true);assert.equal(second.alreadyProcessed,true);assert.equal(couponUsage,1);
});

test("capture can reconcile a fresh provider-confirmed capture after a local failed status",async()=>{
 let updated=false;const db=fakeDatabase(async(sql)=>{if(sql.startsWith("SELECT p.id,p.booking_id"))return[[{id:3,booking_id:77,amount:"20.00",payment_status:"failed",booking_status:"pending",booking_payment_status:"failed",coupon_id:null}]];if(sql.startsWith("SELECT id,booking_status,payment_status FROM bookings"))return[[{id:77,booking_status:"pending",payment_status:"failed"}]];if(sql.startsWith("SELECT id FROM payments WHERE booking_id"))return[[]];if(sql.startsWith("UPDATE payments SET gateway_payment_id")){updated=sql.includes("'failed'");return[{affectedRows:1}];}if(sql.startsWith("SELECT id FROM cancellation_requests"))return[[]];return[{}];});const model=createPaymentModel(db);await model.capture({paymentId:3,paymentIdGateway:"pay_123456",amountPaise:2000,allowFailedReconciliation:true});assert.equal(updated,true);assert.equal(db.connection.committed,true);
});

test("webhook transaction rolls back on amount mismatch and duplicate event IDs do not repeat work",async()=>{
 let inserted=0,processed=0;const db=fakeDatabase(async(sql)=>{if(sql.startsWith("INSERT INTO payment_webhook_events")){inserted++;if(inserted>1){const e=Error("duplicate");e.code="ER_DUP_ENTRY";throw e;}return[{affectedRows:1}];}if(sql.startsWith("SELECT p.id,p.amount"))return[[{id:2,amount:"10.00",payment_status:"created",booking_id:8,coupon_id:null}]];if(sql.startsWith("UPDATE payment_webhook_events SET processed")){processed++;return[{affectedRows:1}];}return[[]];});const model=createPaymentModel(db);await assert.rejects(model.processWebhook({eventId:"evt-one",eventType:"payment.captured",payload:{payload:{payment:{entity:{id:"pay_123456",order_id:"order_123456",amount:999}}}}}),/PAYMENT_AMOUNT_MISMATCH/);assert.equal(db.connection.rolledBack,true);assert.equal(processed,0);const duplicate=await model.processWebhook({eventId:"evt-one",eventType:"payment.captured",payload:{}});assert.equal(duplicate.duplicate,true);assert.equal(processed,0);
});

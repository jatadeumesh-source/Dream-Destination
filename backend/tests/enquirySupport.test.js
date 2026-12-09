import test from "node:test";
import assert from "node:assert/strict";
import {validateContactBody,validateTravelEnquiryBody,validateSupportTicketBody,validateSupportMessageBody,validateTicketStatus} from "../validators/enquiryValidator.js";
import {createEnquiryController} from "../controllers/enquiryController.js";
import {createSupportController} from "../controllers/supportController.js";
import contactRoutes from "../routes/contactRoutes.js";
import enquiryRoutes from "../routes/enquiryRoutes.js";
import supportRoutes from "../routes/supportRoutes.js";

const res=()=>({statusCode:200,status(n){this.statusCode=n;return this;},json(x){this.body=x;return this;}});
const routePaths=(router)=>router.stack.filter(x=>x.route).map(x=>x.route.path);

test("contact, travel enquiry and support validators reject unsafe and invalid input",()=>{
 assert.equal(validateContactBody({name:"A Person",email:"USER@example.com",message:"Please contact me soon."}).value.email,"user@example.com");
 assert.ok(validateContactBody({name:"A Person",email:"x@y.com",message:"long enough message",status:"resolved"}).error);
 assert.ok(validateTravelEnquiryBody({name:"A Person",email:"a@b.com",destination_id:"x",startDate:"2030-01-01",message:"Please help"},{today:"2029-01-01"}).error);
 assert.equal(validateTravelEnquiryBody({email:"",destination:"Coast",startDate:"2030-01-01",adults:2,children:1,message:"Please advise"},{user:{id:4,full_name:"A Person",email:"a@b.com"},today:"2029-01-01"}).value.travellerCount,3);
 assert.ok(validateSupportTicketBody({subject:"Help",description:"Something has gone wrong",status:"closed"}).error);
 assert.ok(validateSupportMessageBody({message:"hello",sender_id:9}).error);
 assert.ok(validateTicketStatus({status:"unknown"}).error);
});

test("travel enquiry controller uses authenticated owner ID and hides other users' records",async()=>{
 const calls=[];const service={create:async(v)=>{calls.push(["create",v.userId]);return{id:5};},getMine:async(id,userId)=>{calls.push(["get",id,userId]);return null;}};
 const c=createEnquiryController(service),createRes=res();
 await c.create({body:{name:"A Person",email:"a@b.com",destination:"Coast",startDate:"2030-01-01",message:"Please advise"},user:{id:61,full_name:"A Person",email:"a@b.com"}},createRes);
 assert.equal(createRes.statusCode,201);assert.deepEqual(calls[0],["create",61]);
 const getRes=res();await c.getMine({params:{id:"4"},user:{id:61}},getRes);assert.equal(getRes.statusCode,404);assert.deepEqual(calls[1],["get","4",61]);
});

test("support admin reply notification is best-effort and tied to ticket owner",async()=>{
 let notified;const service={getAdmin:async(id)=>({id,user_id:44,ticket_number:"DD-SUP-1"}),addMessage:async()=>({id:7})};
 const c=createSupportController(service,async(v)=>{notified=v;throw new Error("notification unavailable");});const response=res();
 await c.adminAdd({params:{id:"5"},body:{message:"We are looking into this issue."},user:{id:2}},response);
 assert.equal(response.statusCode,201);assert.equal(notified.userId,44);assert.match(notified.message,/DD-SUP-1/);
});

test("public contact and travel submission plus protected support routes are registered",()=>{
 assert.deepEqual(routePaths(contactRoutes),["/"]);assert.deepEqual(routePaths(enquiryRoutes),["/","/mine","/:id"]);
 assert.ok(routePaths(supportRoutes).includes("/tickets"));assert.ok(routePaths(supportRoutes).includes("/tickets/:id/messages"));
 assert.ok(supportRoutes.stack.some(x=>x.name==="protect"||x.handle?.name==="protect"));
});

import test from "node:test";
import assert from "node:assert/strict";
import {validateReviewCreate,validateReviewUpdate,validateReviewModeration} from "../validators/reviewValidator.js";
import {validateCommunityPostBody,validateCommentBody,validateCommunityStatus} from "../validators/communityValidator.js";
import {createReviewModel} from "../models/Review.js";
import {createCommunityModel} from "../models/Community.js";
import {createReviewController} from "../controllers/reviewController.js";
import {createCommunityController} from "../controllers/communityController.js";
import reviewRoutes from "../routes/reviewRoutes.js";
import communityRoutes from "../routes/communityRoutes.js";

const res=()=>({statusCode:200,status(n){this.statusCode=n;return this;},json(x){this.body=x;return this;}});
const routePaths=(router)=>router.stack.filter(x=>x.route).map(x=>x.route.path);

test("review validators enforce one target, rating bounds, and forbid status mass assignment",()=>{
 const valid={destination_id:3,rating:5,review_text:"A detailed experience that meets the minimum length."};
 assert.equal(validateReviewCreate(valid).value.rating,5);assert.ok(validateReviewCreate({...valid,package_id:2}).error);
 assert.ok(validateReviewCreate({...valid,rating:6}).error);assert.ok(validateReviewCreate({...valid,status:"approved"}).error);
 assert.ok(validateReviewUpdate({verified_booking:1}).error);assert.ok(validateReviewModeration({status:"deleted"}).error);
});

test("community validators only accept HTTPS media and safe post fields",()=>{
 const valid={title:"A mountain visit",caption:"A useful account of our trip",media:[{media_url:"https://cdn.example.test/photo.jpg",media_type:"image"}]};
 assert.equal(validateCommunityPostBody(valid).value.media[0].media_type,"image");
 assert.ok(validateCommunityPostBody({...valid,media:[{media_url:"http://example.test/a.jpg"}]}).error);
 assert.ok(validateCommunityPostBody({...valid,status:"approved"}).error);assert.ok(validateCommentBody({comment_text:"Nice trip",user_id:4}).error);
 assert.ok(validateCommunityStatus({status:"published"}).error);
});

test("review creation binds owner to authenticated ID and derives verification only from an eligible paid booking",async()=>{
 const calls=[];const conn={beginTransaction:async()=>calls.push("begin"),commit:async()=>calls.push("commit"),rollback:async()=>calls.push("rollback"),release:()=>{},execute:async(sql,args)=>{calls.push([sql,args]);if(sql.includes("FROM destinations"))return [[{id:3}]];if(sql.includes("FROM bookings"))return [[{id:8,user_id:12,package_id:5,booking_status:"confirmed",payment_status:"paid"}]];if(sql.includes("FROM payments"))return [[{id:1}]];if(sql.includes("FROM package_destinations"))return [[{1:1}]];if(sql.includes("FROM reviews WHERE booking_id"))return [[]];if(sql.startsWith("INSERT INTO reviews"))return [{insertId:19}];return [[]];}};
 const created=await createReviewModel({getConnection:async()=>conn}).create({destinationId:3,packageId:null,bookingId:8,rating:5,title:null,reviewText:"A detailed verified travel review."},12);
 assert.equal(created.user_id,12);assert.equal(created.verified_booking,1);assert.deepEqual(calls.at(-1),"commit");
 assert.ok(calls.some(v=>Array.isArray(v)&&v[0].includes("WHERE id=? FOR UPDATE")&&v[1][0]===8));
});

test("review create rejects a booking belonging to another user and rolls back",async()=>{
 const calls=[];const conn={beginTransaction:async()=>{},commit:async()=>calls.push("commit"),rollback:async()=>calls.push("rollback"),release:()=>{},execute:async(sql)=>{if(sql.includes("FROM destinations"))return [[{id:3}]];if(sql.includes("FROM bookings"))return [[{id:8,user_id:99,package_id:5,booking_status:"confirmed",payment_status:"paid"}]];return [[]];}};
 await assert.rejects(createReviewModel({getConnection:async()=>conn}).create({destinationId:3,packageId:null,bookingId:8,rating:4,title:null,reviewText:"A detailed review from another user."},12),/BOOKING_NOT_ELIGIBLE/);
 assert.deepEqual(calls,["rollback"]);
});

test("community creation starts pending and transactionally stores approved destination association",async()=>{
 const calls=[];const conn={beginTransaction:async()=>calls.push("begin"),commit:async()=>calls.push("commit"),rollback:async()=>calls.push("rollback"),release:()=>{},execute:async(sql,args)=>{calls.push([sql,args]);if(sql.includes("FROM destinations"))return [[{id:2}]];if(sql.startsWith("INSERT INTO community_posts"))return [{insertId:6}];if(sql.startsWith("INSERT INTO community_media"))return [{insertId:8}];return [[]];}};
 const post=await createCommunityModel({getConnection:async()=>conn}).create(11,{destinationId:2,title:"A short trip",caption:"A detailed travel story shared here.",media:[{media_url:"https://cdn.example.test/p.jpg",media_type:"image",caption:null}]});
 assert.equal(post.status,"pending");assert.equal(post.user_id,11);assert.ok(calls.some(v=>Array.isArray(v)&&v[0].startsWith("INSERT INTO community_media")));assert.equal(calls.at(-1),"commit");
});

test("moderation notifications are best-effort and community likes use duplicate-safe result",async()=>{
 const review=createReviewController({moderate:async()=>({id:1,user_id:12,status:"approved"})},async()=>{throw new Error("notification failed");});const rr=res();
 await review.moderate({params:{id:"1"},body:{status:"approved"}},rr);assert.equal(rr.statusCode,200);
 const community=createCommunityController({like:async()=>"duplicate"});const cr=res();await community.like({params:{id:"4"},user:{id:12}},cr);assert.equal(cr.body.already_liked,true);
});

test("review and community routes expose moderation-safe route sets",()=>{
 assert.ok(routePaths(reviewRoutes).includes("/mine"));assert.ok(routePaths(reviewRoutes).includes("/:id/helpful"));
 assert.ok(routePaths(communityRoutes).includes("/posts/:id/comments"));assert.ok(routePaths(communityRoutes).includes("/posts/:id/like"));
});

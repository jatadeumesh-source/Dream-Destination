import test from "node:test";
import assert from "node:assert/strict";
import {createNotificationService} from "../services/notificationService.js";
import {createNotificationModel} from "../models/Notification.js";
import {createNotificationController} from "../controllers/notificationController.js";
import router from "../routes/notificationRoutes.js";

const res=()=>({statusCode:200,status(n){this.statusCode=n;return this;},json(x){this.body=x;return this;}});

test("notification service sanitizes text, validates user, and never accepts blank content",async()=>{
 const calls=[];const service=createNotificationService({create:async(v)=>{calls.push(v);return v;}});
 await service.createNotification({userId:7,title:"  New trip\u0000 ",message:"  Ready\u0001 to travel  ",notificationType:"booking"});
 assert.deepEqual(calls[0],{userId:7,title:"New trip",message:"Ready to travel",notificationType:"booking"});
 await assert.rejects(service.createNotification({userId:0,title:"x",message:"y"}),/INVALID_NOTIFICATION_USER/);
 await assert.rejects(service.createNotification({userId:7,title:" ",message:"message"}),/INVALID_NOTIFICATION/);
});

test("notification listing and mutations are scoped to the authenticated user",async()=>{
 const calls=[];const db={execute:async(sql,args)=>{calls.push([sql,args]);if(sql.startsWith("SELECT id,title"))return [[{id:3}]];if(sql.startsWith("SELECT COUNT"))return [[{total:1}]];if(sql.startsWith("UPDATE notifications"))return [{affectedRows:1}];if(sql.startsWith("DELETE"))return [{affectedRows:1}];return [[]];}};
 const model=createNotificationModel(db);await model.list(17,{limit:20,offset:0,unread:true});await model.markRead(3,17);await model.remove(3,17);
 assert.ok(calls.every(([,args])=>args.includes(17)));
 assert.match(calls[0][0],/user_id=\? AND is_read=0/);assert.deepEqual(calls[2][1],[3,17]);assert.deepEqual(calls[3][1],[3,17]);
});

test("notification controller validates pagination and uses req.user.id",async()=>{
 const calls=[];const c=createNotificationController({list:async(id,p)=>{calls.push([id,p]);return{rows:[],total:0};},unreadCount:async(id)=>id,markAllRead:async(id)=>id});
 const bad=res();await c.list({query:{limit:"1000"},user:{id:6}},bad);assert.equal(bad.statusCode,400);
 const good=res();await c.list({query:{unread:"1"},user:{id:6}},good);assert.equal(good.statusCode,200);assert.equal(calls[0][0],6);assert.equal(calls[0][1].unread,true);
});

test("all notification routes are behind authentication and write routes are registered",()=>{
 assert.ok(router.stack.some(x=>x.handle?.name==="protect"||x.name==="protect"));
 const paths=router.stack.filter(x=>x.route).map(x=>x.route.path);assert.ok(paths.includes("/unread-count"));assert.ok(paths.includes("/:id/read"));assert.ok(paths.includes("/read-all"));
});

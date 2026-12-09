import notificationModel from "../models/Notification.js";
const clean=(v,max)=>typeof v==="string"?v.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").slice(0,max):"";
export function createNotificationService(model=notificationModel){return{
 async createNotification({userId,title,message,notificationType}){if(!Number.isSafeInteger(Number(userId))||Number(userId)<1)throw new Error("INVALID_NOTIFICATION_USER");const safeTitle=clean(title,180),safeMessage=clean(message,10000),safeType=notificationType==null?null:clean(notificationType,60);if(!safeTitle||!safeMessage||notificationType!=null&&!safeType)throw new Error("INVALID_NOTIFICATION");return model.create({userId:Number(userId),title:safeTitle,message:safeMessage,notificationType:safeType});},
 list(userId,pagination){return model.list(userId,pagination);},unreadCount(userId){return model.unreadCount(userId);},markRead(id,userId){return model.markRead(id,userId);},markAllRead(userId){return model.markAllRead(userId);},remove(id,userId){return model.remove(id,userId);},removeAll(userId){return model.removeAll(userId);},
};}
const service=createNotificationService();
export const createNotification=(input)=>service.createNotification(input);
export const notifyBestEffort=async(input)=>{try{return await service.createNotification(input);}catch(error){console.error("Create in-app notification failed",error?.code||error?.name||"notification_error");return null;}};
export default service;

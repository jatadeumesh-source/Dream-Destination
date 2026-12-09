import express from "express";
import {protect} from "../middleware/authMiddleware.js";
import {notificationWriteLimiter} from "../middleware/rateLimitMiddleware.js";
import {listNotifications,getUnreadNotificationCount,markNotificationRead,markAllNotificationsRead,deleteNotification,clearNotifications} from "../controllers/notificationController.js";
const router=express.Router();router.use(protect);
router.get("/unread-count",getUnreadNotificationCount);router.patch("/read-all",notificationWriteLimiter,markAllNotificationsRead);router.delete("/",notificationWriteLimiter,clearNotifications);router.get("/",listNotifications);router.patch("/:id/read",notificationWriteLimiter,markNotificationRead);router.delete("/:id",notificationWriteLimiter,deleteNotification);
export default router;

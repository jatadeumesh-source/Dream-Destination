import express from "express";
import {protect} from "../middleware/authMiddleware.js";
import {communityWriteLimiter} from "../middleware/rateLimitMiddleware.js";
import {listCommunityPosts,getCommunityPost,createCommunityPost,updateCommunityPost,deleteCommunityPost,listCommunityComments,createCommunityComment,deleteCommunityComment,likeCommunityPost,unlikeCommunityPost} from "../controllers/communityController.js";
const router=express.Router();const optionalProtect=(req,res,next)=>req.headers.authorization?protect(req,res,next):next();
router.get("/posts",listCommunityPosts);router.post("/posts",protect,communityWriteLimiter,createCommunityPost);router.get("/posts/:id/comments",listCommunityComments);router.post("/posts/:id/comments",protect,communityWriteLimiter,createCommunityComment);router.post("/posts/:id/like",protect,communityWriteLimiter,likeCommunityPost);router.delete("/posts/:id/like",protect,communityWriteLimiter,unlikeCommunityPost);router.get("/posts/:id",optionalProtect,getCommunityPost);router.put("/posts/:id",protect,communityWriteLimiter,updateCommunityPost);router.delete("/posts/:id",protect,communityWriteLimiter,deleteCommunityPost);router.delete("/comments/:id",protect,communityWriteLimiter,deleteCommunityComment);
export default router;

import express from "express";
import { isAuth } from "../middleware/authMiddleware.js";
import {
  createComment,
  createReply,
  deleteComment,
  deleteReply,
  editComments,
  getAllcomments,
  getBlogComments,
  likesComment,
} from "../controllers/comment.controller.js";

const router = express.Router();

// router.post("register", register)
router.route("/:id/create").post(isAuth, createComment);
router.route("/:id/delete").delete(isAuth, deleteComment);
router.route("/:id/edit").put(isAuth, editComments);
router.route("/:id/blog-comment").get(isAuth, getBlogComments);
router.route("/blogs/blog-all-comments").get(isAuth, getAllcomments);
router.route("/:id/liked").get(isAuth, likesComment);
router.post("/:commentId/reply", isAuth, createReply)
router.route("/:commentId/reply/:replyId").delete(isAuth, deleteReply);

export default router;

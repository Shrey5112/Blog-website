import express from "express";
import { isAuth } from "../middleware/authMiddleware.js";
import {
  createBlog,
  deleteBlog,
  dislikeBlog,
  getBookmark,
  getownBlogs,
  getPublishBlog,
  getTotalbloglikes,
  likeBlogs,
  toggleBookmark,
  togglePublish,
  updateBlog,
} from "../controllers/blog.controller.js";
import { singleUpload } from "../middleware/multer.js";

const router = express.Router();

// router.post("register", register)
router.route("/create-blog").post(isAuth, createBlog);
router.route("/:blogId").put(isAuth, singleUpload, updateBlog);
router.route("/get-own-blogs").get(isAuth, singleUpload, getownBlogs);
router.route("/delete-blog/:id").delete(isAuth, deleteBlog);
router.route("/publish-blog").get(getPublishBlog);
router.route("/:blogId/toggle-publish").put(isAuth, togglePublish);
router.route("/:id/like-blog").put(isAuth, likeBlogs);
router.route("/:id/dislike-blog").put(isAuth, dislikeBlog);
router.route("/blogs/total-likes").put(isAuth, getTotalbloglikes);
router.route("/:id/toggle-bookmark").get(isAuth, toggleBookmark);
router.route("/get/all-bookmark").get(isAuth, getBookmark);

export default router;

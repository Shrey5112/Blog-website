import express from "express";
import { getPublicBookmark, toggleBookmarkVisibility } from "../controllers/bookmark.controller.js";
import { isAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/:id/public-bookmark").get(getPublicBookmark);
router.route("/blogs/visibility-bookmark").post(isAuth, toggleBookmarkVisibility);

export default router;
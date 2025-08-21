import express from "express";
import { getAllusers, login, logout, register, totalBookmark, updateProfile } from "../controllers/user.controller.js";
import { isAuth } from "../middleware/authMiddleware.js";
import { singleUpload } from "../middleware/multer.js";

const router = express.Router();

// router.post("register", register)
router.route("/register").post(register);
router.route("/login").post(login);
router.route("/logout").post(logout);
router.route("/profile/update").put(isAuth, singleUpload, updateProfile)
router.route("/allusers").get(getAllusers);
router.route("/bookmark-blogs").get(isAuth, totalBookmark)

export default router;

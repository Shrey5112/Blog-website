import userModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/dataUri.js";
import cloudinary from "../utils/cloudinary.js";
import blogModel from "../models/blogs.model.js";

export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res
        .status(400)
        .json({ status: false, message: "All fields are required" });
    }
    // console.log("fsdfsdfsdfsdf");

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password of minimum 6 digit",
      });
    }

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "Email already exists" });
    }

    const hashpassword = await bcrypt.hash(password, 10);

    await userModel.create({
      firstName,
      lastName,
      email,
      password: hashpassword,
    });
    return res
      .status(200)
      .json({ success: true, message: "Account created successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ status: false, message: "All fields are required" });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const isPasswordvalid = await bcrypt.compare(password, user.password);
    if (!isPasswordvalid) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Password" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.SECRET_KEY, {
      expiresIn: "7d",
    });

    return res
      .status(200)
      .cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({
        success: true,
        message: `Welcome back ${user.firstName}`,
        user,
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    res
      .clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 0,
      })
      .json({
        success: true,
        message: "Successfully Logout",
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    // console.log(">>>", req.id)
    const userId = req.id;
    const {
      firstName,
      lastName,
      occupation,
      bio,
      instagram,
      facebook,
      linkedin,
      github,
    } = req.body;
    const file = req.file;

    // const fileUri = getDataUri(file);
    // let cloudResponse = await cloudinary.uploader.upload(fileUri);

    let cloudResponse;
    if (file) {
      const fileUri = getDataUri(file);
      cloudResponse = await cloudinary.uploader.upload(fileUri);
    }

    const user = await userModel.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    // updating data
    if (firstName) user.firstName = firstName || "";
    if (lastName) user.lastName = lastName || "";
    if (occupation) user.occupation = occupation || "";
    if (instagram) user.instagram = instagram || "";
    if (facebook) user.facebook = facebook || "";
    if (linkedin) user.linkedin = linkedin || "";
    if (github) user.github = github || "";
    if (bio) user.bio = bio || "";
    if (file) user.photoUrl = cloudResponse.secure_url || "";

    await user.save();
    return res.status(200).json({
      message: "Profile updated successfully",
      success: true,
      user,
    });
  } catch (error) {
    console.log("from here");

    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllusers = async (req, res) => {
  try {
    const users = await userModel.find().select("-password");
    if (!users) {
      return res.status(404).json({
        success: false,
        message: "No user found",
      });
    }
    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.log(error);
  }
};

export const totalBookmark = async (req, res) => {
  try {
    const userId = req.id;
    // const blogId = req.params.id;
    const blogsBookmark = await blogModel
      .find({ isBookmark: userId })
      .select("isBookmark");
    console.log("bookmark", blogsBookmark);

    if (!blogsBookmark || blogsBookmark.length == 0) {
      return res.status(200).json({
        success: true,
        message: "No blogs found",
      });
    }

    return res.status(200).json({
      success: true,
      totalBookmarkBlogs: blogsBookmark.length,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error in Total Bookmark",
    });
  }
};

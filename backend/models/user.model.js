import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    occupation: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    photoUrl: {
      type: String,
      default: "",
    },
    Instagram: {
      type: String,
      default: "",
    },
    Linkdin: {
      type: String,
      default: "",
    },
    github: {
      type: String,
      default: "",
    },
    facebook: {
      type: String,
      default: "",
    },
    totalBookmarks: {
      type: Number,
      default: 0,
    },
  },
  { timestamp: true }
);

const userModel = mongoose.models.user || mongoose.model("user", userSchema);
export default userModel;

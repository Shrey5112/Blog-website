import mongoose from "mongoose";

const BookmarkSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
    blog: { type: mongoose.Schema.Types.ObjectId, ref: "blog" },
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const BookmarkModel = mongoose.model("bookmark", BookmarkSchema);
export default BookmarkModel;

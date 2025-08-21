import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "blog",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },
    // commentId: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "comment",
    //   default: null,
    // },
    replies: [
    {
      content: { type: String, required: true },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "user"},
      likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
      createdAt: { type: Date, default: Date.now },
    },
  ],
    likes: {
      type: Array,
      default: [],
    },

    totaloflikes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamp: true,
  }
);

const commentModel = mongoose.model("comment", commentSchema);
export default commentModel;

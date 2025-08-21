import blogModel from "../models/blogs.model.js";
import commentModel from "../models/comment.model.js";

export const createComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.id;
    const { content } = req.body;

    const blog = await blogModel.findById(postId);
    if (!content) {
      return res.status(402).json({
        success: false,
        message: "Content not found",
      });
    }

    const comments = await commentModel.create({
      content,
      userId: userId,
      postId: postId,
    });

    await comments.populate({
      path: "userId",
      select: "firstName lastName photoUrl",
    });

    blog.comments.push(comments._id);
    await blog.save();

    return res.status(200).json({
      success: true,
      message: "Commented successfully",
      comments,
    });
  } catch (error) {
    console.log(error);
  }
};

export const getBlogComments = async (req, res) => {
  try {
    const blogId = req.params.id;
    const comments = await commentModel
      .find({ postId: blogId })
      .populate({
        path: "userId replies.userId",
        select: "firstName lastName photoUrl",
      })
      .sort({ createdAt: -1 });

    if (!comments) {
      return res.status(404).json({
        success: false,
        message: "comment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Comments",
      comments,
    });
  } catch (error) {
    console.log(error);
  }
};

export const deleteComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const userId = req.id;
    const comments = await commentModel.findById(commentId);

    if (!comments) {
      return res.status(404).json({
        success: false,
        message: "comment not found",
      });
    }

    if (comments.userId.toString() !== userId) {
      return res.status(404).json({
        success: false,
        message: "fail to delete",
      });
    }

    const blogId = comments.postId;

    //Delete comments
    await commentModel.findByIdAndDelete(commentId);

    //Delete comments from blog
    await blogModel.findByIdAndUpdate(blogId, {
      $pull: { comments: commentId },
    });

    return res.status(200).json({
      success: true,
      message: "Deleted comment successfully",
    });
  } catch (error) {
    console.log(error);
  }
};

export const editComments = async (req, res) => {
  try {
    const commentId = req.params.id;
    const userId = req.id;
    const { content } = req.body;
    const comments = await commentModel.findById(commentId);

    if (!comments) {
      return res.status(404).json({
        success: false,
        message: "comment not found",
      });
    }

    if (comments.userId.toString() !== userId) {
      return res.status(404).json({
        success: false,
        message: "fail to edit",
      });
    }

    comments.content = content;
    comments.editAt = new Date();
    await comments.save();

    const blogId = comments.postId;

    await blogModel.findByIdAndUpdate(blogId, {
      $pull: { comments: commentId },
    });

    return res.status(200).json({
      success: true,
      message: "Comment edited successfully",
      comments,
    });
  } catch (error) {
    console.log(error);
  }
};

export const likesComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const userId = req.id;

    const comments = await commentModel.findById(commentId).populate("userId");

    if (!comments) {
      return res.status(404).json({
        success: false,
        message: "comment not found",
      });
    }

    const alreadyLikes = comments.likes.includes(userId);

    if (alreadyLikes) {
      comments.likes = comments.likes.filter((id) => id !== userId);
      comments.totaloflikes -= 1;
    } else {
      comments.likes.push(userId);
      comments.totaloflikes += 1;
    }

    // await comments.updateOne({ $addToSet: { likes: userId } });
    await comments.save();

    return res.status(200).json({
      success: true,
      message: alreadyLikes ? "Disliked comment" : "Liked comment",
      comments,
    });
  } catch (error) {
    console.log(error);
  }
};

export const getAllcomments = async (req, res) => {
  try {
    const userId = req.id;
    // const commentsId = req.params.id;

    const myBlogs = await blogModel.find({ author: userId }).select("_id");
    // console.log("myBlogs:",myBlogs)
    const myblogsId = myBlogs.map((blogs) => blogs._id);
    // console.log("myBlogsId:", myblogsId)

    if (myblogsId.length === 0) {
      return res.status(200).json({
        success: true,
        comments: [],
        totaloflikes: 0,
        message: "No blogs is created",
      });
    }

    const comments = await commentModel
      .find({ postId: { $in: myblogsId } })
      .populate("userId", "firstName lastName photoUrl")
      .populate("postId", "title");

    // console.log("comments", comments)

    return res.status(200).json({
      success: true,
      message: "All comments",
      totalComments: comments.length,
      comments,
    });
  } catch (error) {
    console.log(error);
  }
};

export const createReply = async (req, res) => {
  try {
    const { content } = req.body;
    const commentId = req.params.commentId;
    const userId = req.id;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Reply content is required",
      });
    }

    const comment = await commentModel.findById(commentId).populate("userId", "firstName lastName photoUrl");
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const newReply = {
      content,
      userId,
      likes: [],
      createdAt: new Date(),
    };

    comment.replies.push(newReply);
    await comment.save();

    // Populate the userId of the newly added reply
    const populatedReply = await commentModel.populate(comment, {
      path: "replies.userId",
      select: "firstName lastName photoUrl",
    });

    return res.status(201).json({
      success: true,
      message: "Reply created successfully",
      reply: populatedReply.replies[populatedReply.replies.length - 1], // last reply
    });
  } catch (error) {
    console.error("Reply creation error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const deleteReply = async (req, res) => {
  try {
    const {replyId, commentId} = req.params;
    // const userId = req.id;
    await commentModel.findByIdAndDelete(replyId);

    await commentModel.findByIdAndUpdate(commentId, {
      $pull: { replies: replyId },
    });

    return res.status(200).json({
      success: true,
      message: "Deleted reply successfully",
    });
  } catch (error) {
    console.error("Error deleting reply:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

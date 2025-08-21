import blogModel from "../models/blogs.model.js";
import cloudinary from "../utils/cloudinary.js";
import getDataUri from "../utils/dataUri.js";

export const createBlog = async (req, res) => {
  try {
    const { title, category } = req.body;
    if (!title || !category) {
      return res
        .status(404)
        .json({ success: false, message: "Title and category is required" });
    }

    const blog = await blogModel.create({
      title: title,
      category: category,
      author: req.id,
    });
    if (!blog) {
      return res.status(403).json({
        success: false,
        message: "Blog is req",
      });
    }
    return res.status(201).json({
      success: true,
      message: "Blog is created successfully",
      blog,
    });
  } catch (error) {
    return res.status(503).json({
      success: false,
      message: "Blog is not created",
    });
  }
};

export const updateBlog = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { title, subtitle, description, category } = req.body;
    const file = req.file;

    if (!title || !subtitle || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "All details are required",
      });
    }

    const updateBlog = await blogModel.findById(blogId).populate("author");
    if (!updateBlog) {
      return res.status(403).json({
        success: false,
        message: "Blogs are not found",
      });
    }

    let thumbnail;

    if (file) {
      const fileUri = getDataUri(file);
      thumbnail = await cloudinary.uploader.upload(fileUri);
    }

    const updateData = {
      title,
      subtitle,
      description,
      category,
      author: req.id,
      thumbnail: thumbnail?.secure_url,
    };

    const blog = await blogModel.findByIdAndUpdate(blogId, updateData, {
      new: true,
    });

    return res.status(200).json({
      success: true,
      message: "Blog is updated successfully",
      blog,
    });
  } catch (error) {
    // console.log(error)
    return res.status(500).json({
      success: false,
      message: "Fail to update blog",
    });
  }
};

export const getownBlogs = async (req, res) => {
  try {
    const userId = req.id;
    // console.log("ss", userId)
    if (!userId) {
      return res.status(400).json({
        message: "User not found",
        success: false,
      });
    }

    const getBlog = await blogModel.find({ author: userId }).populate({
      path: "author",
      select: "firstName lastName photoUri",
    });
    if (!getBlog) {
      return res.status(404).json({
        success: false,
        message: "No blog found",
        getBlog: [],
      });
    }

    return res.status(200).json({
      success: true,
      getBlog,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error in getBlogs" });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    console.log(">>", req.params);
    const blogId = req.params.id;
    const userId = req.id;
    const blog = await blogModel.findById(blogId);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
        success: false,
      });
    }
    if (blog.author.toString() !== userId) {
      return res.status(403).json({
        message: "User not found",
        success: false,
      });
    }
    console.log(">>>", blogId);
    await blogModel.findByIdAndDelete(blogId);
    return res.status(201).json({
      message: "Blog delete successfully",
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error in delete",
    });
  }
};

export const getPublishBlog = async (req, res) => {
  try {
    const blogs = await blogModel
      .find({ isPublished: true })
      .populate({
        path: "author",
        select: "firstName lastName photoUri",
      })
      .sort({ createdAt: -1 });

    if (!blogs) {
      return res.status(405).json({
        success: false,
        message: "No blog is found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Published blog successfully",
      blogs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error in Publish",
    });
  }
};

export const togglePublish = async (req, res) => {
  try {
    // console.log(">>", req.params)
    const { blogId } = req.params;
    // console.log(blogId);
    const blogs = await blogModel.findById(blogId);
    // console.log(blogs);
    blogs.isPublished = !blogs.isPublished;
    await blogs.save();

    const statusMessage = blogs.isPublished ? "Publish" : "Unpublish";
    return res.status(200).json({
      success: true,
      message: `Blog is ${statusMessage}`,
      blogs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Error in toggle Publish",
    });
  }
};

export const likeBlogs = async (req, res) => {
  try {
    const userId = req.id;
    const blog = await blogModel
      .findById(req.params.id)
      .populate({ path: "likes" });
    // console.log(blog);
    if (!blog) {
      return res.status(405).json({
        success: false,
        message: "No blog is found",
      });
    }
    await blog.updateOne({ $addToSet: { likes: userId } });
    // await blogModel.updateOne(req.params.id, {$addToSet: {likes: userId}})
    await blog.save();
    return res.status(200).json({
      success: true,
      message: "Blog is liked",
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error in Likes",
    });
  }
};

export const dislikeBlog = async (req, res) => {
  try {
    const userId = req.id;
    const blog = await blogModel.findById(req.params.id);
    // console.log(blog);
    if (!blog) {
      return res.status(405).json({
        success: false,
        message: "No blog is found",
      });
    }
    await blog.updateOne({ $pull: { likes: userId } });
    // await blogModel.updateOne(req.params.id, {$addToSet: {likes: userId}})
    await blog.save();
    return res.status(200).json({
      success: true,
      message: "Blog is disliked",
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error in disLike",
    });
  }
};

export const getTotalbloglikes = async (req, res) => {
  try {
    const userId = req.id;
    const blogs = await blogModel.find({ author: userId }).select("likes");

    const totalLikes = blogs.reduce(
      (acc, blog) => acc + (blog.likes?.length || 0),
      0
    );

    return res.status(200).json({
      success: true,
      totalBlogs: blogs.length,
      totalLikes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error in Total Likes",
    });
  }
};

export const toggleBookmark = async (req, res) => {
  try {
    const userId = req.id;
    const blogId = req.params.id;
    const blog = await blogModel.findById(req.params.id);
    // console.log(blog);
    if (!blog) {
      return res.status(405).json({
        success: false,
        message: "No blog is found",
      });
    }
    const isBookmarked = blog.isBookmark.includes(userId);

    const update = isBookmarked
      ? { $pull: { isBookmark: userId } }
      : { $addToSet: { isBookmark: userId } };

    const updatedBlog = await blogModel.findByIdAndUpdate(blogId, update, {
      new: true,
    });

    return res.status(200).json({
      success: true,
      message: isBookmarked ? "Bookmark removed" : "Blog bookmarked",
      blog: updatedBlog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error in not bookmark",
    });
  }
};

export const getBookmark = async (req, res) => {
  try {
    const userId = req.id;
    const blogs = await blogModel
      .find({ isBookmark: userId })
      .populate("author");

    if (!blogs || blogs.length == 0) {
      return res.status(404).json({
        success: false,
        message: "No blog is found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Bookmark blog retrived",
      blogs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Fail to get bookmark",
    });
  }
};

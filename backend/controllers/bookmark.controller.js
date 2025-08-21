import BookmarkModel from "../models/bookmark.model.js";

export const getPublicBookmark = async (req, res) => {
  const userId = req.params.id;

  try {
    const publicBookmarks = await BookmarkModel.find({
      user: userId,
      isPublic: true,
    }).populate("blog");

    res
      .status(200)
      .json({ message: "Public bookmarks fetched", data: publicBookmarks });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching bookmarks", error: err.message });
  }
};

export const toggleBookmarkVisibility = async (req, res) => {
  const userId = req.id; // Set via auth middleware
  const { blogId } = req.body;

  if (!blogId) {
    return res.status(400).json({ success: false, message: "Blog ID is required" });
  }

  try {
    const existing = await BookmarkModel.findOne({ user: userId, blog: blogId });

    if (existing) {
      // Toggle visibility
      existing.isPublic = !existing.isPublic;
      const updated = await existing.save();

      return res.status(200).json({
        success: true,
        message: `Bookmark visibility toggled to ${updated.isPublic ? "public" : "private"}`,
        bookmark: updated,
      });
    }

    // Create new public bookmark by default
    const newBookmark = new BookmarkModel({
      user: userId,
      blog: blogId,
      isPublic: true,
    });

    const saved = await newBookmark.save();

    return res.status(201).json({
      success: true,
      message: "Bookmark created and set to public",
      bookmark: saved,
    });
  } catch (err) {
    console.error("ToggleBookmarkVisibility error:", err);
    res.status(500).json({
      success: false,
      message: "Error toggling bookmark visibility",
      error: err.message,
    });
  }
};
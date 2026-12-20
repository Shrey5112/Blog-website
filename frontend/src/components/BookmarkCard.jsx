import React from "react";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";



const BookmarkCard = ({ blog }) => {
  const navigate = useNavigate();
  const date = new Date(blog.createdAt);
  const formattedDate = date.toLocaleDateString("en-GB");

    const toggleBookmark = async () => {
    try {
      const res = await api.post(
        `/bookmark/blogs/visibility-bookmark`,
        { selectBlog },
        { withCredentials: true }
      );

      if (res.data.success) {
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 dark:border-gray-600 p-5 rounded-2xl shadow-lg border hover:scale-105 transition-all">
      <img src={blog.thumbnail} alt="" className="rounded-lg" />
      <div className="text-sm mt-2">
        By {blog.author.firstName?.toUpperCase()} | {blog.category} |{" "}
        {formattedDate};
      </div>
      <h1 className="text-xl font-semibold">{blog.title}</h1>
      <p className="text-gray-500">{blog.subtitle}</p>
      <div className="flex items-center justify-between">
        <Button
          onClick={() => navigate(`/blogs/${blog._id}`)}
          className="mt-4 px-4 py-2 rounded-lg text-sm cursor-pointer"
        >
          Read More
        </Button>
        {/* <div className="flex">
          <Switch id="public" className="cursor-pointer" />
          <Label htmlFor="public" className="pl-0.5">
            Public
          </Label>
        </div> */}
      </div>
    </div>
  );
};

export default BookmarkCard;

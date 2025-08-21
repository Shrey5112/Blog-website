import React, { useEffect, useState } from "react";
import {
  Breadcrumb,
  // BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Share2 } from "lucide-react";
import axios from "axios";
import {
  FaHeart,
  FaRegHeart,
  FaBookmark,
  FaRegBookmark,
} from "react-icons/fa6";
import { setBlog } from "@/redux/blogSlice";
import { toast } from "sonner";
import CommentBox from "@/components/CommentBox";

const BlogView = () => {
  const params = useParams();
  // console.log("param", params)
  const blogId = params.blogId;
  const { blog } = useSelector((store) => store.blog);
  const { user } = useSelector((store) => store.auth);
  const selectedBlog = blog.find((blog) => blog._id === blogId);
  const [blogLike, setBlogLike] = useState(selectedBlog?.likes.length);
  // const blogComments = selectedBlog?.comments.length;
  // const { comment } = useSelector(store => store.comment)
  const [liked, setLiked] = useState(
    selectedBlog?.likes.includes(user?._id) || false
  );
  const [bookmark, setBookmark] = useState(false);
  console.log("selected blog", selectedBlog);

  useEffect(() => {
    if (selectedBlog && user) {
      setBookmark(selectedBlog.isBookmark.includes(user._id));
    }
  }, [selectedBlog, user]);

  const dispatch = useDispatch();

  const likeOrDislikeHandler = async () => {
    try {
      const action = liked ? "dislike-blog" : "like-blog";
      const res = await axios.put(
        `http://localhost:3000/blog/${selectedBlog?._id}/${action}`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        const updatedLikes = liked ? blogLike - 1 : blogLike + 1;
        setBlogLike(updatedLikes);
        setLiked(!liked);

        const updatedBlogData = blog.map((p) =>
          p._id === selectedBlog._id
            ? {
                ...p,
                likes: liked
                  ? p.likes.filter((id) => id !== user._id)
                  : [...p.likes, user._id],
              }
            : p
        );
        toast.success(res.data.message);
        dispatch(setBlog(updatedBlogData));
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response.data.message);
    }
  };

  const toggleBookmark = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/blog/${selectedBlog?._id}/toggle-bookmark`,
        { withCredentials: true }
      );

      if (res.data.success) {
        const updatedBlog = res.data.blog;
        // console.log("blog", updatedBlog);
        // console.log("fsdfs", selectedBlog);
        const isNowBookmarked = updatedBlog.isBookmark.includes(user._id);

        const updatedBlogData = blog.map((p) =>
          p._id === updatedBlog._id ? updatedBlog : p
        );

        setBookmark(isNowBookmarked);
        dispatch(setBlog(updatedBlogData));
        toast.success(res.data.message);
      } else {
        toast.error("Failed to update");
      }
    } catch (error) {
      console.error("Toggle bookmark error:", error);
      toast.error("Something went wrong");
    }
  };

  const changeTimeFormat = (isoDate) => {
    const date = new Date(isoDate);
    const options = { day: "numeric", month: "long", year: "numeric" };
    const formattedDate = date.toLocaleDateString("en-GB", options);
    return formattedDate;
  };

  const handleShare = (blogId) => {
    const blogUrl = `${window.location.origin}/blogs/${blogId}`;

    if (navigator.share) {
      navigator
        .share({
          title: "Check out this blog!",
          text: "Read this amazing blog post.",
          url: blogUrl,
        })
        .then(() => console.log("Shared successfully"))
        .catch((err) => console.error("Error sharing:", err));
    } else {
      // fallback: copy to clipboard
      navigator.clipboard.writeText(blogUrl).then(() => {
        toast.success("Blog link copied to clipboard!");
      });
    }
  };

  //   useEffect(()=>{
  //     window.scrollTo(0,0)
  //   },[])
  return (
    <div className="pt-14">
      <div className="max-w-6xl mx-auto p-10">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <Link to="/" className="cursor-pointer">
                Home
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator />

            <BreadcrumbItem>
              <Link to="/publish-blogs" className="cursor-pointer">
                Blogs
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator />

            <BreadcrumbItem>
              <BreadcrumbPage className="cursor-pointer">{selectedBlog.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {/* Blog Header */}
        <div className="my-8">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            {selectedBlog.title}
          </h1>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-4">
              <Avatar>
                <AvatarImage src={selectedBlog.author.photoUrl} alt="Author" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">
                  {selectedBlog.author.firstName} {selectedBlog.author.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedBlog.author.occupation}
                </p>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              Published on {changeTimeFormat(selectedBlog.createdAt)} • 8 min
              read
            </div>
          </div>
        </div>

        {/* Featured Image */}
        <div className="mb-8 rounded-lg overflow-hidden">
          <img
            src={selectedBlog?.thumbnail}
            alt="Next.js Development"
            width={1000}
            height={500}
            className="w-full object-cover"
          />
          <p className="text-sm text-muted-foreground mt-2 italic">
            {selectedBlog.subtitle}
          </p>
        </div>
        {/* <div className="bg-yellow-500"> */}
        <div className="bg-transparent">
          <div
            dangerouslySetInnerHTML={{ __html: selectedBlog?.description }}
          />
        </div>
        {/* <div>{selectedBlog?.description}</div> */}
        {/* </div> */}
        <div className="mt-10">
          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-8">
            <Badge variant="secondary">Next.js</Badge>
            <Badge variant="secondary">React</Badge>
            <Badge variant="secondary">Web Development</Badge>
            <Badge variant="secondary">JavaScript</Badge>
          </div>

          {/* Engagement */}
          <div className="flex items-center justify-between border-y dark:border-gray-800 border-gray-300 py-4 mb-8">
            <div className="flex items-center space-x-4">
              <Button
                onClick={likeOrDislikeHandler}
                variant="ghost"
                size="sm"
                className="flex items-center gap-1 cursor-pointer"
              >
                {liked ? (
                  <FaHeart
                    size={"24"}
                    className="cursor-pointer text-red-600"
                  />
                ) : (
                  <FaRegHeart
                    size={"24"}
                    className="cursor-pointer hover:text-gray-600 text-white"
                  />
                )}

                <span>{blogLike}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Comments {selectedBlog?.comments.length}</span>
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                className="cursor-pointer"
                onClick={toggleBookmark}
              >
                {bookmark ? (
                  <FaBookmark fill="white" className="h-4 w-4" />
                ) : (
                  <FaRegBookmark className="h-4 w-4" />
                )}
              </Button>
              <Button
                onClick={() => handleShare(selectedBlog._id)}
                variant="ghost"
                size="sm"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <CommentBox selectedBlog={selectedBlog} />
      </div>
    </div>
  );
};

export default BlogView;

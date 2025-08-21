import { setBlog } from "@/redux/blogSlice";
import { setComment } from "@/redux/commentSlice";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { Edit, LucideSend, Trash2 } from "lucide-react";
import axios from "axios";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import userLogo from "../assets/user.jpg";
import { BsThreeDots } from "react-icons/bs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";

const CommentBox = ({ selectedBlog }) => {
  const { user } = useSelector((store) => store.auth);
  //   console.log(">>>>", a)
  const { blog } = useSelector((store) => store.blog);
  const { comment } = useSelector((store) => store.comment);
  const [content, setContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editedContent, setEditedContent] = useState("");
  const [reply, setReply] = useState("");
  const [activeReplyId, setActiveReplyId] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    getAllPostcomments();
  }, []);

  const getAllPostcomments = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/comment/${selectedBlog._id}/blog-comment`,
        {
          withCredentials: true,
        }
      );
      const data = res.data.comments;
      dispatch(setComment(data));
    } catch (error) {
      console.log(error);
    }
  };

  const changeEventHandler = async (e) => {
    const { value } = e.target;
    if (value.trim()) {
      setContent(value);
    } else {
      setContent("");
    }
  };

  const commentHandler = async () => {
    try {
      const res = await axios.post(
        `http://localhost:3000/comment/${selectedBlog._id}/create`,
        { content },
        { withCredentials: true }
      );

      // console.log("ress", res.data);

      if (res.data.success) {
        let updatedcommentData;

        if (comment.length >= 1) {
          updatedcommentData = [...comment, res.data.comment];
        } else {
          updatedcommentData = [res.data.comment];
        }
        dispatch(setComment(updatedcommentData));
        const updatedblogData = blog.map((blog) =>
          blog._id === selectedBlog._id
            ? { ...blog, comments: updatedcommentData }
            : blog
        );

        dispatch(setBlog(updatedblogData));
        setContent("");
        getAllPostcomments();
      }
    } catch (error) {
      console.log("Error in commentHandler", error);
    }
  };

  const editCommentHandler = async (id) => {
    try {
      const res = await axios.put(
        `http://localhost:3000/comment/${id}/edit`,
        { content: editedContent },
        { withCredentials: true }
      );
      if (res.data.success) {
        const updatedcommentData = comment.map((item) =>
          item._id === id ? { ...item, content: editedContent } : item
        );
        dispatch(setComment(updatedcommentData));
        toast.success(res.data.message);
        setEditingCommentId(null);
        setEditedContent("");
        getAllPostcomments();
      }
    } catch (error) {
      console.log(error);
    }
  };

  const likeCommentHandler = async (id) => {
    try {
      const res = await axios.get(`http://localhost:3000/comment/${id}/liked`, {
        withCredentials: true,
      });
      if (res.data.success) {
        const updatedComment = res.data.updatedComment;

        const updatedCommentList = comment.map((item) =>
          item._id === id ? updatedComment : item
        );
        dispatch(setComment(updatedCommentList));
        getAllPostcomments();
      }
    } catch (error) {
      console.log(error);
    }
  };

  const deleteComment = async (id) => {
    try {
      const res = await axios.delete(
        `http://localhost:3000/comment/${id}/delete`,
        { withCredentials: true }
      );
      const data = res.data.success;
      if (data) {
        const deleteComments = comment.filter((item) => item._id !== id);
        dispatch(setComment(deleteComments));
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleReplyToggle = (id) => {
    setActiveReplyId((prevId) => (prevId === id ? null : id));
  };

  const handleCancel = () => {
    setActiveReplyId(null);
  };

  const handleReplyClick = async (id) => {
    if (!id) return console.error("Missing comment ID");

    try {
      if (!reply.trim()) {
        toast.warning("Reply cannot be empty.");
        return;
      }
      const res = await axios.post(
        `http://localhost:3000/comment/${id}/reply`,
        {
          content: reply,
          userId: user?._id,
          // blogId: blog?._id,
        },
        { withCredentials: true }
      );

      console.log(">>", res);

      if (res.data.success) {
        const newReply = res.data.reply;

        const updatedComments = comment.map((c) =>
          c._id === id
            ? {
                ...c,
                replies: c.replies ? [...c.replies, newReply] : [newReply],
              }
            : c
        );
        console.log("UpdatedComment", updatedComments);

        dispatch(setComment(updatedComments));
        setReply("");
        setActiveReplyId(null);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const deleteReply = async (commentId, replyId) => {
    try {
      const res = await axios.delete(
        `http://localhost:3000/comment/${commentId}/reply/${replyId}`,
        { withCredentials: true }
      );
      console.log(res);
      if (res.data.success) {
        const updateComment = comment.map((item) =>
          item._id === commentId
            ? {
                ...item,
                replies: item.replies.filter((item) => item._id !== replyId),
              }
            : item
        );
        dispatch(setComment(updateComment));
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log("Delete reply error:", error);
    }
  };

  return (
    <div>
      <div className="flex gap-4 mb-4 items-center">
        <Avatar>
          <AvatarImage
            src={user?.photoUrl || userLogo}
            className="rounded-full w-10 h-10 object-cover"
          />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <h3 className="font-semibold">
          {user.firstName} {user.lastName}
        </h3>
      </div>
      <div className="flex gap-3">
        <Textarea
          placeholder="Leave a comment"
          className="bg-gray-100 dark:bg-gray-800"
          onChange={changeEventHandler}
          //   onChange={(e)=>setContent(e.target.value)}
          value={content}
        />
        <Button onClick={commentHandler} className="cursor-pointer">
          <LucideSend />
        </Button>
      </div>
      {comment.length > 0 ? (
        <div className="mt-7 bg-gray-100 dark:bg-gray-800 p-5 rounded-md">
          {comment.map((item, index) => {
            // console.log("item", item);
            return (
              <div key={index} className="mb-6">
                <div className="flex flex-col md:flex-row justify-between">
                  <div className="flex gap-3 items-start">
                    <Avatar>
                      <AvatarImage
                        src={item?.userId?.photoUrl || userLogo}
                        className="rounded-full w-10 h-10 object-cover"
                      />
                      <AvatarFallback>CN</AvatarFallback>
                    </Avatar>

                    <div className="space-y-2 md:w-[400px] w-full">
                      <div>
                        <h1 className="font-semibold text-base">
                          {item?.userId?.firstName} {item?.userId?.lastName}
                          <span className="text-sm ml-2 font-light text-gray-500 dark:text-gray-400">
                            yesterday
                          </span>
                        </h1>
                      </div>

                      {editingCommentId === item?._id ? (
                        <>
                          <Textarea
                            value={editedContent}
                            onChange={(e) => setEditedContent(e.target.value)}
                            className="bg-gray-100 dark:bg-gray-700 text-sm p-2 rounded-md resize-none"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => editCommentHandler(item?._id)}
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingCommentId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </>
                      ) : (
                        <p className="text-sm text-gray-800 dark:text-gray-200">
                          {item?.content}
                        </p>
                      )}

                      <div className="flex gap-5 items-center text-sm text-gray-600 dark:text-gray-300">
                        <div
                          className="flex gap-1 items-center cursor-pointer"
                          onClick={() => likeCommentHandler(item?._id)}
                        >
                          {item?.likes.includes(user._id) ? (
                            <FaHeart fill="red" />
                          ) : (
                            <FaRegHeart />
                          )}
                          <span>{item?.totaloflikes}</span>
                        </div>

                        <p
                          onClick={() => handleReplyToggle(item?._id)}
                          className="cursor-pointer hover:underline"
                        >
                          Reply
                        </p>
                      </div>

                      {activeReplyId === item?._id && (
                        <div className="mt-2 space-y-2 w-full">
                          <Textarea
                            value={reply}
                            onChange={(e) => setReply(e.target.value)}
                            placeholder="Write your reply..."
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white dark:bg-gray-800"
                          />
                          <div className="flex gap-2">
                            <Button onClick={() => handleReplyClick(item?._id)}>
                              Submit
                            </Button>
                            <Button variant="outline" onClick={handleCancel}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}

                      {item?.replies?.map((reply, index) => (
                        <div key={index} className="">
                          <div className="flex gap-3">
                            <Avatar>
                              <AvatarImage
                                src={user?.photoUrl || userLogo}
                                className="rounded-full w-10 h-10 object-cover"
                              />
                              <AvatarFallback>CN</AvatarFallback>
                            </Avatar>
                            <div className="space-y-2 md:w-[400px] w-full">
                              <div className="">
                                <p>
                                  {reply.userId?.firstName}{" "}
                                  {reply.userId?.lastName}
                                </p>
                              </div>
                              <div className="flex justify-between items-center">
                              <p className="text-sm text-gray-800 dark:text-gray-200">
                                {reply.content}
                              </p>
                              {user._id === item?.userId?._id && (
                                <DropdownMenu>
                                  <DropdownMenuTrigger className="cursor-pointer">
                                    <BsThreeDots />
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent className="w-[180px] bg-white dark:bg-gray-800 shadow-md rounded-md border border-gray-200 dark:border-gray-600">
                                    {/* <DropdownMenuItem
                                      onClick={() => {
                                        setEditingCommentId(item?._id);
                                        setEditedContent(item?.content);
                                      }}
                                      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                                    >
                                      <Edit className="w-4 h-4 text-gray-500" />
                                      Edit
                                    </DropdownMenuItem> */}
                                    <DropdownMenuItem
                                      onClick={() => deleteReply(item._id, reply._id)}
                                      className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900 hover:rounded cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4 text-red-500" />
                                      Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {user._id === item?.userId?._id && (
                    <DropdownMenu>
                      <DropdownMenuTrigger className="cursor-pointer">
                        <BsThreeDots />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-[180px] bg-white dark:bg-gray-800 shadow-md rounded-md border border-gray-200 dark:border-gray-600">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditingCommentId(item?._id);
                            setEditedContent(item?.content);
                          }}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                        >
                          <Edit className="w-4 h-4 text-gray-500" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => deleteComment(item?._id)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

export default CommentBox;

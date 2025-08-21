import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import axios from "axios";
import { Edit, Eye, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Comments = () => {
  const [allComments, setAllComments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getAllComments();
  }, []);

  const getAllComments = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/comment/blogs/blog-all-comments`,
        { withCredentials: true }
      );
      console.log("response", res);
      if (res.data.success) {
        setAllComments(res.data.comments);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="pb-10 pt-20 md:ml-[320px] h-screen">
      <div className="max-w-6xl mx-auto mt-8 ">
        <Card className="w-full p-5 space-y-2 dark:bg-gray-800">
          <Table>
            <TableCaption>A list of your recent comments.</TableCaption>
            <TableHeader>
              <TableRow>
                {/* <TableHead className="w-[100px]">Author</TableHead> */}
                <TableHead>Blog Title</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Author</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allComments?.map((comment, index) => (
                <TableRow key={index}>
                  {/* <TableCell className="font-medium">{item.author.firstName}</TableCell> */}
                  <TableCell className="flex gap-4 items-center">
                    {/* <img src={item.thumbnail} alt="" className='w-20 rounded-md hidden md:block' /> */}
                    {comment.postId.title}
                  </TableCell>
                  <TableCell>{comment.content}</TableCell>
                  <TableCell className="">{comment.userId.firstName}</TableCell>
                  <TableCell className="text-right flex gap-3 items-center justify-center">
                    <Eye
                      className="cursor-pointer"
                      onClick={() => navigate(`/blogs/${comment.postId._id}`)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};

export default Comments;

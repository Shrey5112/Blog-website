import BookmarkCard from "@/components/BookmarkCard";
import { setBlog } from "@/redux/blogSlice";
import axios from "axios";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

const Bookmark = ({ selectBlog }) => {
  const dispatch = useDispatch();
  const { blog } = useSelector((store) => store.blog);

  useEffect(() => {
    const getAllBookmark = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3000/blog/get/all-bookmark`,
          {
            withCredentials: true,
          }
        );
        // console.log("kuchbhi", res);
        if (res.data.success) {
          dispatch(setBlog(res.data.blogs));
        }
      } catch (error) {
        console.log(error);
      }
    };
    getAllBookmark();
  }, []);

  return (
    <div>
      <div className="p-4 h-full md:pr-20 md:ml-[320px] pt-20">
        {/* <Card className="md:p-10 p-4 dark:bg-gray-800"> */}
        <div className="flex flex-col min-h-screen">
          <main className="flex-grow">
            <div className="max-w-6xl mx-auto text-center flex flex-col space-y-4 items-center">
              <h1 className="text-4xl font-bold text-center">Bookmark Blogs</h1>
              <hr className="w-24 text-center border-2 border-red-500 rounded-full" />
            </div>
            <div className="max-w-6xl mx-auto grid gap-10 grid-cols-1 md:grid-cols-3 py-10 px-4 md:px-0 items-start">
              {blog?.map((key, ind) => {
                return <BookmarkCard blog={key} key={ind} />;
              })}
              {/* <Button
              onClick={() =>
                togglePublishUnpublish(
                  selectBlog.isPublished ? "false" : "true"
                )
              }
            >
              {selectBlog?.isPublished ? "UnPublish" : "Publish"}
            </Button> */}
            </div>
          </main>
        </div>
        {/* </Card> */}
      </div>
    </div>
  );
};

export default Bookmark;

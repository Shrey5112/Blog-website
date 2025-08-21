import React from "react";
import Signup from "./pages/Signup";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Blogs from "./pages/Blogs";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import About from "./pages/About";
import { Toaster } from "./components/ui/sonner";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Comments from "./pages/Comments";
import YourBlog from "./pages/YourBlog";
import CreateBlog from "./pages/CreateBlog";
import UpdateBlog from "./pages/UpdateBlog";
import BlogView from "./pages/BlogView";
import SearchList from "./pages/SearchList";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import PageNotFound from "./pages/PageNotFound";
import Bookmark from "./pages/Bookmark";

const router = createBrowserRouter([
  {
    path: "*",
    element: (
      <>
        <PageNotFound />
      </>
    ),
  },
  {
    path: "/",
    element: (
      <>
        <Navbar />
        <Home />
        <Footer />
      </>
    ),
  },
  {
    path: "/publish-blogs",
    element: (
      <>
        <Navbar />
        <Blogs />
        {/* <Footer /> */}
      </>
    ),
  },
  {
    path: "/about",
    element: (
      <>
        <Navbar />
        <About />
        <Footer />
      </>
    ),
  },
  {
    path: "/search",
    element: (
      <>
        <Navbar />
        <SearchList />
        <Footer />
      </>
    ),
  },
  {
    path: "/blogs/:blogId",
    element: (
      <>
        <Navbar />
        <ProtectedRoute>
          <BlogView />
        </ProtectedRoute>
      </>
    ),
  },
  // {
  //   path: "/write-blog",
  //   element: <><Navbar/><CreateBlog /></>
  // },

  // {
  //   path: "/profile",
  //   element: <><Navbar/><Dashboard/><Profile /></>
  // },
  // {
  //   path: "write-blog/:blogId",
  //       element: <><Navbar/><CreateBlog /></>
  // },
  {
    // path: "/dashboard",
    // element: <><Navbar/><Dashboard /></>,
    // },
    // {
    path: "/dashboard",
    element: (
      <>
        <Navbar />
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </>
    ),
    children: [
      {
        path: "write-blog",
        element: (
          <>
            <CreateBlog />
          </>
        ),
      },
      {
        path: "write-blog/:blogId",
        element: (
          <>
            <UpdateBlog />
          </>
        ),
      },
      {
        path: "your-blog",
        element: <YourBlog />,
      },
      {
        path: "comments",
        element: <Comments />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
        path: "bookmark",
        element: <Bookmark />,
      },
    ],
  },
  {
    path: "/signup",
    element: (
      <>
        <Navbar />
        <PublicRoute>
          <Signup />
        </PublicRoute>
      </>
    ),
  },
  {
    path: "/login",
    element: (
      <>
        <Navbar />
        <PublicRoute>
          <Login />
        </PublicRoute>
      </>
    ),
  },
]);

const App = () => {
  return (
    <>
      <Toaster />
      <RouterProvider router={router} />
    </>
  );
};

export default App;

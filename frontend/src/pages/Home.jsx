import RecentBlogs from "@/components/RecentBlogs";
import Hero from "../components/Hero";
import { Button } from "../components/ui/button";
import React from "react";
import PopularUsers from "@/components/PopularAuthors";

const Home = () => {
  return (
    <div className="py-20">
      <Hero />
      <RecentBlogs />
      <PopularUsers />
    </div>
  );
};

export default Home;

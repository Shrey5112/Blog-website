import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const PublicRoute = ({ children }) => {
  const { user, loading } = useSelector((store) => store.auth);
  console.log(">>", user);

  if (loading) return <div>Loading...</div>;

  return !user ? children : <Navigate to={"/"} />;
};

export default PublicRoute;

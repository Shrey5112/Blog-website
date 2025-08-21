import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

const ProtectedRoute = ({children}) => {
    const {user, loading} = useSelector(store=>store.auth)
    console.log(">>", user)

    if (loading) return <div>Loading...</div>

  return user ? children:<Navigate to={'/login'}/>
  
}

export default ProtectedRoute




// import { Navigate } from "react-router-dom";
// import { useUser } from "../Context/appContext";

// const ProtectedRoutes = ({ children }) => {
//   const { isLogin } = useUser();
//   if (isLogin === null) return <div>Loading...</div>;

//   if (!isLogin) return <Navigate to="/login" replace />;
//   return children;
// };

// export default ProtectedRoutes;

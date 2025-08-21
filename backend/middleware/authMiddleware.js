import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const isAuth = async (req, res, next) => {
//   console.log(req.cookies);
  const token = req.cookies.token;

  try {
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token not found",
      });
    }

    const decode = jwt.verify(token, process.env.SECRET_KEY);

    if (!decode) {
      return res.status(401).json({
        success: false,
        message: "Token is invalid",
      });
    }
    req.id = decode.userId;
    // console.log(">>", req.id)
    next();
  } catch (error) {
    console.log(error);
  }
};

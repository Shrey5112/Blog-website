import jwt from "jsonwebtoken";

export const isAuth = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Token not found",
    });
  }

  const secret = process.env.SECRET_KEY;
  if (!secret) {
    console.error("SECRET_KEY is not configured");
    return res.status(503).json({
      success: false,
      message: "Authentication is not configured",
    });
  }

  try {
    const decode = jwt.verify(token, secret);
    req.id = decode.userId;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token is invalid or expired",
    });
  }
};

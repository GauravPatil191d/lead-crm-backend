import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload {
  userId: string;
  email: string;
  role: "SUPER_ADMIN" | "SUB_ADMIN" | "SUPPORT_AGENT";
  sessionId: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export default class AuthMiddleware {
  static VerifyToken(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          success: false,
          message: "Access token is required",
        });
      }

      const token = authHeader.split(" ")[1];
      const secret = process.env.JWT_SECRET;

      if (!secret) {
        return res.status(500).json({
          success: false,
          message: "Authentication configuration error",
        });
      }

      const decoded = jwt.verify(token, secret) as AuthPayload;

      if (
        !decoded.userId ||
        !decoded.email ||
        !decoded.role ||
        !decoded.sessionId
      ) {
        return res.status(401).json({
          success: false,
          message: "Invalid access token",
        });
      }

      (req as AuthenticatedRequest).user = decoded;

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired access token",
      });
    }
  }
}
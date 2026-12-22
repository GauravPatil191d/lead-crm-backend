
import { Request, Response, NextFunction } from "express";

import { AuthenticatedRequest } from "./auth_middleware.js";

type UserRole =
  | "SUPER_ADMIN"
  | "SUB_ADMIN"
  | "SUPPORT_AGENT";

export default class RoleMiddleware {
  static AllowRoles(...allowedRoles: UserRole[]) {
    return (
      req: Request,
      res: Response,
      next: NextFunction
    ) => {
      const user = (req as AuthenticatedRequest).user;

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource",
        });
      }

      next();
    };
  }
}

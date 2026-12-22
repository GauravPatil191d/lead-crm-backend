import { Request, Response } from "express";

import AuthEntity from "../models/auth_model.js";
import AuthService from "../service/auth_service.js";
import UserAuditService from "../../audits/service/user_audit_service.js";
 
export default class AuthController {
  static async LoginController(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message: "Email and password are required",
        });
      }

      const authData = new AuthEntity(email.trim(), password);

      const result = await AuthService.LoginService(authData);

      try {
        await UserAuditService.CreateLoginAudit({
          userId: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
          ipAddress: req.ip || "Unknown",
          userAgent: req.get("user-agent") || "Unknown",
        });
      } catch (auditError) {
        console.error("Login Audit Error:", auditError);
      }

      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";

      if (message === "Invalid email or password") {
        return res.status(401).json({
          success: false,
          message,
        });
      }

      if (message === "Your account is inactive") {
        return res.status(403).json({
          success: false,
          message,
        });
      }

      console.error("Login Error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to process login",
      });
    }
  }
}

import { Request, Response } from "express";

 import UserService from "../service/user_service.js";
import UserEntity from "../model/user_model.js";

export default class UserController {
  static async CreateUserController(req: Request, res: Response) {
    try {
      const { name, email, number, role, password } = req.body;

      if (!name || !email || !number || !role || !password) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }

      const userData = new UserEntity({
        name,
        email,
        number,
        role,
        password,
      });

      const result = await UserService.CreateUserService(userData);

      return res.status(201).json({
        success: true,
        message: "User created successfully",
        data: result,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "";

      if (message === "Email already exists") {
        return res.status(409).json({
          success: false,
          message,
        });
      }

      if (
        message === "Invalid user role" ||
        message === "All fields are required"
      ) {
        return res.status(400).json({
          success: false,
          message,
        });
      }

      console.error("Create User Error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to create user",
      });
    }
  }
}

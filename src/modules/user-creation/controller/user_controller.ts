
import { Request, Response } from "express";

 import UserService from "../service/user_service.js";
import UserEntity from "../model/user_model.js";

export default class UserController {
  static GetParam(req: Request, name: string) {
    const value = req.params[name];

    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`Invalid ${name}`);
    }

    return value;
  }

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

  static async GetUsersController(req: Request, res: Response) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;

      if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid pagination values",
        });
      }

      const result = await UserService.GetUsersService(page, limit);

      return res.status(200).json({
        success: true,
        message: "Users fetched successfully",
        data: {
          users: result.users,
          pagination: {
            page,
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
          },
        },
      });
    } catch (error) {
      console.error("Get Users Error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to fetch users",
      });
    }
  }

  static async GetSupportAgentsController(_req: Request, res: Response) {
    try {
      const result = await UserService.GetSupportAgentsService();

      return res.status(200).json({
        success: true,
        message: "Support agents fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error("Get Support Agents Error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to fetch support agents",
      });
    }
  }

  static async GetUserByIdController(req: Request, res: Response) {
    try {
      const result = await UserService.GetUserByIdService(
        UserController.GetParam(req, "userId")
      );

      return res.status(200).json({
        success: true,
        message: "User fetched successfully",
        data: result,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "";

      return res.status(message === "User not found" ? 404 : 400).json({
        success: false,
        message: message || "Unable to fetch user",
      });
    }
  }

  static async UpdateUserController(req: Request, res: Response) {
    try {
      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        return res.status(400).json({
          success: false,
          message: "A user update object is required",
        });
      }

      const result = await UserService.UpdateUserService(
        UserController.GetParam(req, "userId"),
        req.body
      );

      return res.status(200).json({
        success: true,
        message: "User updated successfully",
        data: result,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "";

      if (message === "User not found") {
        return res.status(404).json({ success: false, message });
      }

      if (message === "Email already exists") {
        return res.status(409).json({ success: false, message });
      }

      if (
        message.startsWith("Invalid") ||
        message.includes("must be") ||
        message === "No valid fields provided for update"
      ) {
        return res.status(400).json({ success: false, message });
      }

      console.error("Update User Error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to update user",
      });
    }
  }

  static async DeleteUserController(req: Request, res: Response) {
    try {
      const result = await UserService.DeleteUserService(
        UserController.GetParam(req, "userId")
      );

      return res.status(200).json({
        success: true,
        message: "User deleted successfully",
        data: result,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "";

      return res.status(message === "User not found" ? 404 : 400).json({
        success: false,
        message: message || "Unable to delete user",
      });
    }
  }
}

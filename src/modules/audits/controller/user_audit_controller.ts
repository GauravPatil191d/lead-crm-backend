import { Request, Response } from "express";
import UserAuditService from "../service/user_audit_service.js";

export default class UserAuditController {
  static async GetAuditLogsController(req: Request, res: Response) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const userId =
        typeof req.query.userId === "string"
          ? req.query.userId
          : undefined;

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

      const result = await UserAuditService.GetAuditLogsService(
        page,
        limit,
        userId
      );

      return res.status(200).json({
        success: true,
        message: "User audit logs fetched successfully",
        data: {
          logs: result.logs,
          pagination: {
            page,
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
          },
        },
      });
    } catch (error) {
      console.error("Get Audit Logs Error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to fetch user audit logs",
      });
    }
  }
}
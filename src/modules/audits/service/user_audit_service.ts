import UserAuditEntity from "../model/user_audit_model.js";
import UserAuditRepository from "../repository/user_audit_repository.js";

interface LoginAuditInput {
  userId: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "SUB_ADMIN" | "SUPPORT_AGENT";
  ipAddress: string;
  userAgent: string;
}

export default class UserAuditService {
  static async CreateLoginAudit(data: LoginAuditInput) {
    const auditData = new UserAuditEntity({
      ...data,
      action: "LOGIN",
      createdAt: new Date(),
    });

    return await UserAuditRepository.CreateAuditLog(auditData);
  }

  static async GetAuditLogsService(
    page: number,
    limit: number,
    userId?: string
  ) {
    return await UserAuditRepository.GetAuditLogs(
      page,
      limit,
      userId
    );
  }
}
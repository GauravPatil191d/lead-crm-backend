export interface CreateUserAuditData {
  userId: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "SUB_ADMIN" | "SUPPORT_AGENT";
  action: "LOGIN";
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

export default class UserAuditEntity implements CreateUserAuditData {
  userId: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "SUB_ADMIN" | "SUPPORT_AGENT";
  action: "LOGIN";
  ipAddress: string;
  userAgent: string;
  createdAt: Date;

  constructor(data: CreateUserAuditData) {
    this.userId = data.userId;
    this.name = data.name;
    this.email = data.email;
    this.role = data.role;
    this.action = data.action;
    this.ipAddress = data.ipAddress;
    this.userAgent = data.userAgent;
    this.createdAt = data.createdAt;
  }
}
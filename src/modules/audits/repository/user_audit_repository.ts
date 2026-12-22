import { getClient } from "../../../config/db.js";
import UserAuditEntity from "../model/user_audit_model.js";

export default class UserAuditRepository {
  static async CreateAuditLog(auditData: UserAuditEntity) {
    const client = await getClient();

    const result = await client
      .db("master")
      .collection("user_audit_logs")
      .insertOne(auditData);

    return result.insertedId;
  }

  static async GetAuditLogs(
    page: number,
    limit: number,
    userId?: string
  ) {
    const client = await getClient();

    const collection = client
      .db("master")
      .collection("user_audit_logs");

    const filter = userId ? { userId } : {};

    const [logs, total] = await Promise.all([
      collection
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),

      collection.countDocuments(filter),
    ]);

    return {
      logs,
      total,
    };
  }
}
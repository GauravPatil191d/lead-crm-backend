import { Router } from "express";

import UserAuditController from "../controller/user_audit_controller.js";
import RoleMiddleware from "../../../middleware/role_middleware.js";

const UserAuditRouter = Router();

UserAuditRouter.use(
  RoleMiddleware.AllowRoles("SUPER_ADMIN")
);

UserAuditRouter.get(
  "/logs",
  UserAuditController.GetAuditLogsController
);

export default UserAuditRouter;
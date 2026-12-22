import { Router } from "express";
import RoleMiddleware from "../../../middleware/role_middleware.js";
import LeadExportController from "../controller/lead_export_controller.js";
 
const LeadExportRouter = Router();

LeadExportRouter.use(
  RoleMiddleware.AllowRoles("SUPER_ADMIN", "SUB_ADMIN")
);

LeadExportRouter.post("/excel", LeadExportController.ExportExcelController);

export default LeadExportRouter;
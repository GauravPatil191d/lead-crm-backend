import { Router } from "express";
import LeadController from "../controller/lead_controller.js";
import RoleMiddleware from "../../../middleware/role_middleware.js";

const LeadAssignmentRouter = Router();

LeadAssignmentRouter.use(
  RoleMiddleware.AllowRoles("SUPER_ADMIN", "SUB_ADMIN")
);

LeadAssignmentRouter.get("/agents", LeadController.GetAgentsController);
LeadAssignmentRouter.patch("/assign", LeadController.AssignLeadController);
LeadAssignmentRouter.patch("/reassign", LeadController.AssignLeadController);

export default LeadAssignmentRouter;
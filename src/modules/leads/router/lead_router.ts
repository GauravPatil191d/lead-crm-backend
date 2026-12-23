import { Router } from "express";
import LeadController from "../controller/lead_controller.js";
import RoleMiddleware from "../../../middleware/role_middleware.js";

const LeadRouter = Router();

LeadRouter.get("/", LeadController.GetLeadsController);
LeadRouter.get("/tags", LeadController.GetTagsController);
LeadRouter.post(
  "/",
  RoleMiddleware.AllowRoles("SUPER_ADMIN", "SUB_ADMIN"),
  LeadController.CreateLeadController
);
LeadRouter.post(
  "/tags",
  RoleMiddleware.AllowRoles("SUPER_ADMIN", "SUB_ADMIN"),
  LeadController.CreateTagController
);
LeadRouter.put(
  "/tags/:tagId",
  RoleMiddleware.AllowRoles("SUPER_ADMIN", "SUB_ADMIN"),
  LeadController.UpdateTagController
);
LeadRouter.delete(
  "/tags/:tagId",
  RoleMiddleware.AllowRoles("SUPER_ADMIN", "SUB_ADMIN"),
  LeadController.DeleteTagController
);

LeadRouter.get("/:leadId", LeadController.GetLeadByIdController);
LeadRouter.put("/:leadId", LeadController.UpdateLeadController);
LeadRouter.delete(
  "/:leadId",
  RoleMiddleware.AllowRoles("SUPER_ADMIN", "SUB_ADMIN"),
  LeadController.DeleteLeadController
);

LeadRouter.post("/:leadId/notes", LeadController.AddNoteController);
LeadRouter.put("/:leadId/notes/:noteId", LeadController.UpdateNoteController);
LeadRouter.delete("/:leadId/notes/:noteId", LeadController.DeleteNoteController);

export default LeadRouter;
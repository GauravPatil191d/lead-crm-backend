
import { Router } from "express";

import UserController from "../controller/user_controller.js";
import RoleMiddleware from "../../../middleware/role_middleware.js";

const NewUserRouter = Router();

NewUserRouter.use(
  RoleMiddleware.AllowRoles("SUPER_ADMIN")
);

NewUserRouter.post(
  "/create-user",
  UserController.CreateUserController
);

export default NewUserRouter;

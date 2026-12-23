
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

NewUserRouter.get(
  "/get-all-users",
  UserController.GetUsersController
);

NewUserRouter.get(
  "/support-agents",
  UserController.GetSupportAgentsController
);

NewUserRouter.get(
  "/users/:userId",
  UserController.GetUserByIdController
);

NewUserRouter.put(
  "/users/:userId",
  UserController.UpdateUserController
);

NewUserRouter.delete(
  "/users/:userId",
  UserController.DeleteUserController
);

export default NewUserRouter;

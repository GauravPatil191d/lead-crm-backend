import bcrypt from "bcrypt";
import { ObjectId } from "mongodb";

import UserRepository from "../repository/user_repository.js";
import UserEntity, { UserRole } from "../model/user_model.js";

export default class UserService {
  static ValidateId(id: string) {
    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid user ID");
    }

    return new ObjectId(id);
  }

  static async CreateUserService(userData: UserEntity) {
    const { name, email, number, role, password } = userData;

    if (!name || !email || !number || !role || !password) {
      throw new Error("All fields are required");
    }

    const allowedRoles: UserRole[] = [
      "SUPER_ADMIN",
      "SUB_ADMIN",
      "SUPPORT_AGENT",
    ];

    if (!allowedRoles.includes(role)) {
      throw new Error("Invalid user role");
    }

    const existingUser = await UserRepository.FindUserByEmail(
      email.toLowerCase().trim()
    );

    if (existingUser) {
      throw new Error("Email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new UserEntity({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      number: number.trim(),
      role,
      password: hashedPassword,
    });

    const userId = await UserRepository.CreateUser(newUser);

    return {
      id: userId,
      name: newUser.name,
      email: newUser.email,
      number: newUser.number,
      role: newUser.role,
    };
  }

  static async GetUsersService(page: number, limit: number) {
    return UserRepository.GetUsers(page, limit);
  }

  static async GetSupportAgentsService() {
    return UserRepository.GetSupportAgents();
  }

  static async GetUserByIdService(id: string) {
    const userId = this.ValidateId(id);
    const user = await UserRepository.FindUserById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }

  static async UpdateUserService(id: string, data: Record<string, unknown>) {
    const userId = this.ValidateId(id);
    const existingUser = await UserRepository.FindUserById(userId);

    if (!existingUser) {
      throw new Error("User not found");
    }

    const allowedFields = [
      "name",
      "email",
      "number",
      "role",
      "password",
      "isActive",
    ];
    const invalidFields = Object.keys(data).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length) {
      throw new Error(`Invalid user fields: ${invalidFields.join(", ")}`);
    }

    const update: Partial<{
      name: string;
      email: string;
      number: string;
      role: UserRole;
      password: string;
      isActive: boolean;
    }> = {};

    if (data.name !== undefined) {
      if (typeof data.name !== "string" || !data.name.trim()) {
        throw new Error("Name must be a non-empty string");
      }
      update.name = data.name.trim();
    }

    if (data.email !== undefined) {
      if (typeof data.email !== "string" || !data.email.trim()) {
        throw new Error("Email must be a non-empty string");
      }

      const email = data.email.toLowerCase().trim();
      const existingEmail = await UserRepository.FindUserByEmail(email);

      if (
        existingEmail &&
        existingEmail._id.toString() !== userId.toString()
      ) {
        throw new Error("Email already exists");
      }

      update.email = email;
    }

    if (data.number !== undefined) {
      if (typeof data.number !== "string" || !data.number.trim()) {
        throw new Error("Number must be a non-empty string");
      }
      update.number = data.number.trim();
    }

    if (data.role !== undefined) {
      const allowedRoles: UserRole[] = [
        "SUPER_ADMIN",
        "SUB_ADMIN",
        "SUPPORT_AGENT",
      ];

      if (
        typeof data.role !== "string" ||
        !allowedRoles.includes(data.role as UserRole)
      ) {
        throw new Error("Invalid user role");
      }
      update.role = data.role as UserRole;
    }

    if (data.password !== undefined) {
      if (typeof data.password !== "string" || !data.password) {
        throw new Error("Password must be a non-empty string");
      }
      update.password = await bcrypt.hash(data.password, 12);
    }

    if (data.isActive !== undefined) {
      if (typeof data.isActive !== "boolean") {
        throw new Error("isActive must be a boolean");
      }
      update.isActive = data.isActive;
    }

    if (Object.keys(update).length === 0) {
      throw new Error("No valid fields provided for update");
    }

    await UserRepository.UpdateUser(userId, {
      ...update,
      updatedAt: new Date(),
    });

    return UserRepository.FindUserById(userId);
  }

  static async DeleteUserService(id: string) {
    const userId = this.ValidateId(id);
    const existingUser = await UserRepository.FindUserById(userId);

    if (!existingUser) {
      throw new Error("User not found");
    }

    const result = await UserRepository.DeleteUser(userId);

    if (result.deletedCount === 0) {
      throw new Error("User not found");
    }

    return { id };
  }
}
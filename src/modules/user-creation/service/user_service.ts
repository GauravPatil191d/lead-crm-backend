import bcrypt from "bcrypt";

import UserRepository from "../repository/user_repository.js";
import UserEntity, { UserRole } from "../model/user_model.js";

export default class UserService {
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
}
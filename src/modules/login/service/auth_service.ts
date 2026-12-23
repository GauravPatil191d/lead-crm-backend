import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";

import AuthEntity from "../models/auth_model.js";
import AuthRepository from "../repository/auth_repository.js";

export default class AuthService {
  static async LoginService(authData: AuthEntity) {
    if (!authData.email || !authData.password) {
      throw new Error("Email and password are required");
    }

    const user = await AuthRepository.FindUserByEmail(authData.email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    if (!user.isActive) {
      throw new Error("Your account is inactive");
    }

    const isPasswordValid = await bcrypt.compare(
      authData.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const sessionId = randomUUID();

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        sessionId,
      },
      secret,
      {
        expiresIn: "15m",
      }
    );

    return {
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        number: user.number,
        role: user.role,
      },
    };
  }
}
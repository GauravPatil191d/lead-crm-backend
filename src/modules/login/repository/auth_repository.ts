import { getClient } from "../../../config/db.js";
import { AuthUser } from "../models/auth_model.js";

export default class AuthRepository {
  static async FindUserByEmail(email: string): Promise<AuthUser | null> {
    const client = await getClient();

    const user = await client
      .db("master")
      .collection<AuthUser>("new_users")
      .findOne({ email: email.toLowerCase().trim() });

    return user;
  }
}
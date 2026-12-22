
import { getClient } from "../../../config/db.js";
import { CreateUserData } from "../model/user_model.js";
 
export default class UserRepository {
  static async FindUserByEmail(email: string) {
    const client = await getClient();

    return client
      .db("master")
      .collection("new_users")
      .findOne({ email });
  }

  static async CreateUser(userData: CreateUserData) {
    const client = await getClient();

    const result = await client
      .db("master")
      .collection("new_users")
      .insertOne({
        ...userData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

    return result.insertedId;
  }
}

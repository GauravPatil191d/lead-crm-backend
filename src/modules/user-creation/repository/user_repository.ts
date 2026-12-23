
import { getClient } from "../../../config/db.js";
import { CreateUserData, UserRole } from "../model/user_model.js";
import { ObjectId } from "mongodb";
 
export default class UserRepository {
  static async FindUserByEmail(email: string) {
    const client = await getClient();

    return client
      .db("master")
      .collection("new_users")
      .findOne({ email });
  }

  static async FindUserById(id: ObjectId) {
    const client = await getClient();

    return client
      .db("master")
      .collection("new_users")
      .findOne(
        { _id: id },
        { projection: { password: 0 } }
      );
  }

  static async GetUsers(page: number, limit: number) {
    const client = await getClient();
    const collection = client
      .db("master")
      .collection("new_users");

    const [users, total] = await Promise.all([
      collection
        .find({}, { projection: { password: 0 } })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      collection.countDocuments(),
    ]);

    return { users, total };
  }

  static async GetSupportAgents() {
    const client = await getClient();

    return client
      .db("master")
      .collection("new_users")
      .find(
        { role: "SUPPORT_AGENT" satisfies UserRole, isActive: true },
        { projection: { password: 0 } }
      )
      .sort({ name: 1 })
      .toArray();
  }

  static async UpdateUser(
    id: ObjectId,
    update: Partial<CreateUserData> & {
      isActive?: boolean;
      updatedAt: Date;
    }
  ) {
    const client = await getClient();

    return client
      .db("master")
      .collection("new_users")
      .updateOne({ _id: id }, { $set: update });
  }

  static async DeleteUser(id: ObjectId) {
    const client = await getClient();

    return client
      .db("master")
      .collection("new_users")
      .deleteOne({ _id: id });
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

import "dotenv/config";
import bcrypt from "bcrypt";

import { connectDb, getClient } from "../src/config/db.js";

async function CreateSuperAdmin() {
  try {
    await connectDb();

    const client = await getClient();
    const collection = client.db("master").collection("new_users");

    const email = "gaurav@gmail.com";

    const existingUser = await collection.findOne({ email });

    if (existingUser) {
      console.log("User already exists:", email);
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash("gaurav123", 12);

    const result = await collection.insertOne({
      name: "Gaurav Patil",
      email,
      number: "8828943861",
      role: "SUPER_ADMIN",
      password: hashedPassword,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log("Super Admin created successfully:", result.insertedId);

    process.exit(0);
  } catch (error) {
    console.error("Unable to create Super Admin:", error);
    process.exit(1);
  }
}

CreateSuperAdmin();
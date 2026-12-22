import { ObjectId } from "mongodb";

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthUser {
  _id: ObjectId;
  name: string;
  email: string;
  number: string;
  password: string;
  role: "SUB_ADMIN" | "SUPPORT_AGENT";
  isActive: boolean;
}

export default class AuthEntity implements LoginData {
  email: string;
  password: string;

  constructor(email: string, password: string) {
    this.email = email;
    this.password = password;
  }
}
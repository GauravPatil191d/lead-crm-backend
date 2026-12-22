export type UserRole =
  | "SUPER_ADMIN"
  | "SUB_ADMIN"
  | "SUPPORT_AGENT";

export interface CreateUserData {
  name: string;
  email: string;
  number: string;
  role: UserRole;
  password: string;
}

export default class UserEntity implements CreateUserData {
  name: string;
  email: string;
  number: string;
  role: UserRole;
  password: string;

  constructor(data: CreateUserData) {
    this.name = data.name;
    this.email = data.email;
    this.number = data.number;
    this.role = data.role;
    this.password = data.password;
  }
}
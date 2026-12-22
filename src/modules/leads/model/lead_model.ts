import { ObjectId } from "mongodb";

export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "LOST"
  | "WON";

export interface LeadNote {
  _id: ObjectId;
  message: string;
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export default class LeadEntity {
  _id?: ObjectId;
  name: string;
  email: string;
  phone: string;
  source: string;
  status: LeadStatus;
  tags: ObjectId[];
  notes: LeadNote[];
  assignedTo: ObjectId | null;
  assignedBy: ObjectId | null;
  assignedAt: Date | null;
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: {
    name: string;
    email: string;
    phone: string;
    source: string;
    status?: LeadStatus;
    createdBy: ObjectId;
  }) {
    this.name = data.name;
    this.email = data.email;
    this.phone = data.phone;
    this.source = data.source;
    this.status = data.status || "NEW";
    this.tags = [];
    this.notes = [];
    this.assignedTo = null;
    this.assignedBy = null;
    this.assignedAt = null;
    this.createdBy = data.createdBy;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}
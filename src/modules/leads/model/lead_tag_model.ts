import { ObjectId } from "mongodb";

export interface LeadTag {
  _id?: ObjectId;
  name: string;
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
import { ObjectId, Filter, UpdateFilter } from "mongodb";
import { getClient } from "../../../config/db.js";
import LeadEntity, { LeadStatus } from "../model/lead_model.js";
import { LeadTag } from "../model/lead_tag_model.js";

const DB_NAME = "master";

export default class LeadRepository {
  static async Leads() {
    const client = await getClient();
    return client.db(DB_NAME).collection<LeadEntity>("leads");
  }

  static async Tags() {
    const client = await getClient();
    return client.db(DB_NAME).collection<LeadTag>("lead_tags");
  }

  static async CreateLead(data: LeadEntity) {
    const collection = await this.Leads();
    const result = await collection.insertOne(data);
    return result.insertedId;
  }

  static async FindLeadById(id: ObjectId, filter: Filter<LeadEntity> = {}) {
    const collection = await this.Leads();
    return collection.findOne({ _id: id, ...filter } as Filter<LeadEntity>);
  }

  static async GetLeads(
    filter: Filter<LeadEntity>,
    page: number,
    limit: number
  ) {
    const collection = await this.Leads();

    const [data, total] = await Promise.all([
      collection
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      collection.countDocuments(filter),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async UpdateLead(
    id: ObjectId,
    update: UpdateFilter<LeadEntity>,
    filter: Filter<LeadEntity> = {}
  ) {
    const collection = await this.Leads();

    return collection.updateOne(
      { _id: id, ...filter } as Filter<LeadEntity>,
      update
    );
  }

  static async DeleteLead(id: ObjectId) {
    const collection = await this.Leads();
    return collection.deleteOne({ _id: id });
  }

  static async CreateTag(data: LeadTag) {
    const collection = await this.Tags();
    return collection.insertOne(data);
  }

  static async GetTags() {
    const collection = await this.Tags();
    return collection.find().sort({ name: 1 }).toArray();
  }

  static async FindTagByName(name: string) {
    const collection = await this.Tags();
    return collection.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });
  }

  static async FindTagById(id: ObjectId) {
    const collection = await this.Tags();
    return collection.findOne({ _id: id });
  }

  static async UpdateTag(id: ObjectId, name: string) {
    const collection = await this.Tags();
    return collection.updateOne(
      { _id: id },
      { $set: { name, updatedAt: new Date() } }
    );
  }

  static async DeleteTag(id: ObjectId) {
    const collection = await this.Tags();
    return collection.deleteOne({ _id: id });
  }

  static async FindAgent(id: ObjectId) {
    const client = await getClient();
    return client.db(DB_NAME).collection("new_users").findOne({
      _id: id,
      role: "SUPPORT_AGENT",
      isActive: true,
    });
  }

  static async GetAgents() {
    const client = await getClient();
    return client
      .db(DB_NAME)
      .collection("new_users")
      .find(
        { role: "SUPPORT_AGENT", isActive: true },
        { projection: { password: 0 } }
      )
      .sort({ name: 1 })
      .toArray();
  }

  static async GetLeadsForExport(filter: Filter<LeadEntity>) {
    const collection = await this.Leads();
    return collection.find(filter).sort({ createdAt: -1 }).toArray();
  }
}
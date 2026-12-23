import { ObjectId, Filter } from "mongodb";
import bcrypt from "bcrypt";
import LeadEntity, { LeadStatus } from "../model/lead_model.js";
import LeadRepository from "../repository/lead_repository.js";

type UserRole = "SUPER_ADMIN" | "SUB_ADMIN" | "SUPPORT_AGENT";

interface CurrentUser {
  userId: string;
  role: UserRole;
}

const VALID_STATUSES: LeadStatus[] = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "LOST",
  "WON",
];

const ADMIN_ROLES: UserRole[] = ["SUPER_ADMIN", "SUB_ADMIN"];

export default class LeadService {
  static IsAdmin(role: UserRole) {
    return ADMIN_ROLES.includes(role);
  }

  static ValidateId(id: string) {
    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid ID");
    }

    return new ObjectId(id);
  }

  static GetAccessFilter(user: CurrentUser): Filter<LeadEntity> {
    if (user.role === "SUPPORT_AGENT") {
      return { assignedTo: this.ValidateId(user.userId) };
    }

    return {};
  }

  static async CreateLeadService(data: any, user: CurrentUser) {
    if (!this.IsAdmin(user.role)) {
      throw new Error("You are not allowed to create leads");
    }

    const { name, email, phone, source, status } = data;

    if (!name || !email || !phone || !source) {
      throw new Error("Name, email, phone and source are required");
    }

    if (status && !VALID_STATUSES.includes(status)) {
      throw new Error("Invalid lead status");
    }

    const lead = new LeadEntity({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      source: String(source).trim(),
      status: status || "NEW",
      createdBy: this.ValidateId(user.userId),
    });

    const id = await LeadRepository.CreateLead(lead);
    return { ...lead, _id: id };
  }

  static async GetLeadsService(query: any, user: CurrentUser) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

    const filter: Filter<LeadEntity> = this.GetAccessFilter(user);

    if (query.status) {
      const statuses = String(query.status)
        .split(",")
        .map((value) => value.trim().toUpperCase());

      if (statuses.some((status) => !VALID_STATUSES.includes(status as LeadStatus))) {
        throw new Error("Invalid lead status filter");
      }

      filter.status = statuses.length === 1
        ? statuses[0] as LeadStatus
        : { $in: statuses as LeadStatus[] };
    }

    if (query.source) {
      filter.source = String(query.source);
    }

    if (query.tag) {
      filter.tags = this.ValidateId(String(query.tag));
    }

    if (query.assignedTo && this.IsAdmin(user.role)) {
      filter.assignedTo = this.ValidateId(String(query.assignedTo));
    }

    if (query.search) {
      const search = String(query.search).trim();
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
      ];
    }

    if (query.from || query.to) {
      const createdAt: Record<string, Date> = {};

      if (query.from) {
        const from = new Date(String(query.from));
        if (Number.isNaN(from.getTime())) throw new Error("Invalid from date");
        createdAt.$gte = from;
      }

      if (query.to) {
        const to = new Date(String(query.to));
        if (Number.isNaN(to.getTime())) throw new Error("Invalid to date");
        to.setHours(23, 59, 59, 999);
        createdAt.$lte = to;
      }

      filter.createdAt = createdAt;
    }

    return LeadRepository.GetLeads(filter, page, limit);
  }

  static async GetLeadByIdService(id: string, user: CurrentUser) {
    const leadId = this.ValidateId(id);
    const lead = await LeadRepository.FindLeadById(
      leadId,
      this.GetAccessFilter(user)
    );

    if (!lead) throw new Error("Lead not found");

    return lead;
  }

  static async UpdateLeadService(
    id: string,
    data: any,
    user: CurrentUser
  ) {
    const leadId = this.ValidateId(id);
    const existing = await this.GetLeadByIdService(id, user);

    if (user.role === "SUPPORT_AGENT") {
      const allowedFields = ["status"];
      const invalidFields = Object.keys(data).filter(
        (field) => !allowedFields.includes(field)
      );

      if (invalidFields.length) {
        throw new Error("Support agents can only update lead status");
      }
    }

    const update: Record<string, any> = {};

    if (data.name !== undefined) update.name = String(data.name).trim();
    if (data.email !== undefined) update.email = String(data.email).trim().toLowerCase();
    if (data.phone !== undefined) update.phone = String(data.phone).trim();
    if (data.source !== undefined) update.source = String(data.source).trim();

    if (data.status !== undefined) {
      const status = String(data.status).toUpperCase();

      if (!VALID_STATUSES.includes(status as LeadStatus)) {
        throw new Error("Invalid lead status");
      }

      update.status = status;
    }

    if (data.tags !== undefined) {
      if (!this.IsAdmin(user.role)) {
        throw new Error("You are not allowed to update lead tags");
      }

      if (!Array.isArray(data.tags)) throw new Error("Tags must be an array");

      const tagIds = data.tags.map((id: string) => this.ValidateId(id));
      const validTags = await Promise.all(
        tagIds.map((tagId: ObjectId) => LeadRepository.FindTagById(tagId))
      );

      if (validTags.some((tag) => !tag)) {
        throw new Error("One or more tags do not exist");
      }

      update.tags = tagIds;
    }

    if (Object.keys(update).length === 0) {
      throw new Error("No valid fields provided for update");
    }

    update.updatedAt = new Date();

    await LeadRepository.UpdateLead(
      leadId,
      { $set: update },
      this.GetAccessFilter(user)
    );

    return LeadRepository.FindLeadById(leadId);
  }

  static async DeleteLeadService(id: string, user: CurrentUser) {
    if (!this.IsAdmin(user.role)) {
      throw new Error("You are not allowed to delete leads");
    }

    const leadId = this.ValidateId(id);
    const result = await LeadRepository.DeleteLead(leadId);

    if (!result.deletedCount) throw new Error("Lead not found");

    return { message: "Lead deleted successfully" };
  }

  static async CreateTagService(name: string, user: CurrentUser) {
    if (!this.IsAdmin(user.role)) throw new Error("Access denied");

    const tagName = String(name || "").trim();

    if (!tagName) throw new Error("Tag name is required");

    const existing = await LeadRepository.FindTagByName(tagName);
    if (existing) throw new Error("Tag already exists");

    const tag = {
      name: tagName,
      createdBy: this.ValidateId(user.userId),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await LeadRepository.CreateTag(tag);
    return { ...tag, _id: result.insertedId };
  }

  static async GetTagsService() {
    return LeadRepository.GetTags();
  }

  static async UpdateTagService(id: string, name: string, user: CurrentUser) {
    if (!this.IsAdmin(user.role)) throw new Error("Access denied");

    const tagId = this.ValidateId(id);
    const tagName = String(name || "").trim();

    if (!tagName) throw new Error("Tag name is required");

    const tag = await LeadRepository.FindTagById(tagId);
    if (!tag) throw new Error("Tag not found");

    const existing = await LeadRepository.FindTagByName(tagName);
    if (existing && !existing._id?.equals(tagId)) {
      throw new Error("Tag already exists");
    }

    await LeadRepository.UpdateTag(tagId, tagName);
    return LeadRepository.FindTagById(tagId);
  }

  static async DeleteTagService(id: string, user: CurrentUser) {
    if (!this.IsAdmin(user.role)) throw new Error("Access denied");

    const tagId = this.ValidateId(id);
    const tag = await LeadRepository.FindTagById(tagId);

    if (!tag) throw new Error("Tag not found");

    const leads = await LeadRepository.Leads();
    await leads.updateMany(
      { tags: tagId },
      { $pull: { tags: tagId }, $set: { updatedAt: new Date() } }
    );

    await LeadRepository.DeleteTag(tagId);

    return { message: "Tag deleted successfully" };
  }

  static async AddNoteService(
    id: string,
    message: string,
    user: CurrentUser
  ) {
    const lead = await this.GetLeadByIdService(id, user);
    const noteMessage = String(message || "").trim();

    if (!noteMessage) throw new Error("Note message is required");

    const note = {
      _id: new ObjectId(),
      message: noteMessage,
      createdBy: this.ValidateId(user.userId),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await LeadRepository.UpdateLead(
      lead._id!,
      { $push: { notes: note }, $set: { updatedAt: new Date() } },
      this.GetAccessFilter(user)
    );

    return note;
  }

static async UpdateNoteService(
  id: string,
  noteId: string,
  message: string,
  user: CurrentUser
) {
  const lead = await this.GetLeadByIdService(id, user);
  const noteObjectId = this.ValidateId(noteId);
  const noteMessage = String(message || "").trim();

  if (!noteMessage) throw new Error("Note message is required");

  const note = lead.notes.find((item) => item._id.equals(noteObjectId));

  if (!note) throw new Error("Note not found");

  if (
    user.role === "SUPPORT_AGENT" &&
    !note.createdBy.equals(this.ValidateId(user.userId))
  ) {
    throw new Error("You can only update your own notes");
  }

  const collection = await LeadRepository.Leads();

  const result = await collection.updateOne(
    {
      _id: lead._id,
      ...this.GetAccessFilter(user),
    },
    {
      $set: {
        "notes.$[note].message": noteMessage,
        "notes.$[note].updatedAt": new Date(),
        updatedAt: new Date(),
      },
    },
    {
      arrayFilters: [{ "note._id": noteObjectId }],
    }
  );

  if (!result.modifiedCount) throw new Error("Unable to update note");

  return { message: "Note updated successfully" };
}

  static async DeleteNoteService(
    id: string,
    noteId: string,
    user: CurrentUser
  ) {
    const lead = await this.GetLeadByIdService(id, user);
    const noteObjectId = this.ValidateId(noteId);
    const note = lead.notes.find((item) => item._id.equals(noteObjectId));

    if (!note) throw new Error("Note not found");

    if (
      user.role === "SUPPORT_AGENT" &&
      !note.createdBy.equals(this.ValidateId(user.userId))
    ) {
      throw new Error("You can only delete your own notes");
    }

    await LeadRepository.UpdateLead(
      lead._id!,
      {
        $pull: { notes: { _id: noteObjectId } },
        $set: { updatedAt: new Date() },
      } as any,
      this.GetAccessFilter(user)
    );

    return { message: "Note deleted successfully" };
  }

  static async AssignLeadService(
    leadId: string,
    agentId: string,
    user: CurrentUser
  ) {
    if (!this.IsAdmin(user.role)) throw new Error("Access denied");

    const leadObjectId = this.ValidateId(leadId);
    const agentObjectId = this.ValidateId(agentId);

    const lead = await LeadRepository.FindLeadById(leadObjectId);
    if (!lead) throw new Error("Lead not found");

    const agent = await LeadRepository.FindAgent(agentObjectId);
    if (!agent) throw new Error("Active support agent not found");

    await LeadRepository.UpdateLead(leadObjectId, {
      $set: {
        assignedTo: agentObjectId,
        assignedBy: this.ValidateId(user.userId),
        assignedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    return { message: "Lead assigned successfully" };
  }

  static async GetAgentsService(user: CurrentUser) {
    if (!this.IsAdmin(user.role)) throw new Error("Access denied");
    return LeadRepository.GetAgents();
  }

  static async ExportLeadsService(body: any, user: CurrentUser) {
    if (!this.IsAdmin(user.role)) throw new Error("Access denied");

    const filter: Filter<LeadEntity> = {};

  if (body.filters?.status) {
  const statuses: string[] = Array.isArray(body.filters.status)
    ? body.filters.status
    : [body.filters.status];

  const normalizedStatuses = statuses.map((status) =>
    String(status).trim().toUpperCase()
  );

  const invalidStatus = normalizedStatuses.some(
    (status) => !VALID_STATUSES.includes(status as LeadStatus)
  );

  if (invalidStatus) {
    throw new Error("Invalid status filter");
  }

  filter.status = {
    $in: normalizedStatuses as LeadStatus[],
  };
}
    if (body.filters?.source) {
      filter.source = String(body.filters.source);
    }

    if (body.filters?.assignedTo) {
      filter.assignedTo = this.ValidateId(body.filters.assignedTo);
    }

    if (body.filters?.tag) {
      filter.tags = this.ValidateId(body.filters.tag);
    }

    if (body.filters?.search) {
      const search = String(body.filters.search).trim();
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
      ];
    }

    const fields = body.fields || [
      "name",
      "email",
      "phone",
      "source",
      "status",
      "createdAt",
    ];

    const allowedFields = [
      "name",
      "email",
      "phone",
      "source",
      "status",
      "assignedTo",
      "createdAt",
      "updatedAt",
    ];

    if (
      !Array.isArray(fields) ||
      fields.length === 0 ||
      fields.some((field: string) => !allowedFields.includes(field))
    ) {
      throw new Error("Invalid export fields");
    }

    const leads = await LeadRepository.GetLeadsForExport(filter);

    return { leads, fields };
  }
}
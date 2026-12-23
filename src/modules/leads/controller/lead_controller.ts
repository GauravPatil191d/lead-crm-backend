
import { Request, Response } from "express";
import LeadService from "../service/lead_service.js";
import type { AuthPayload } from "../../../middleware/auth_middleware.js";

interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

const GetParam = (req: Request, name: string): string => {
  const value = req.params[name];

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Invalid ${name}`);
  }

  return value;
};

export default class LeadController {
  static async CreateLeadController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.CreateLeadService(req.body, req.user!);
      return res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async GetLeadsController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.GetLeadsService(req.query, req.user!);
      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async GetLeadByIdController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.GetLeadByIdService(
        GetParam(req, "leadId"),
        req.user!
      );

      return res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      return res.status(404).json({ success: false, message: error.message });
    }
  }

  static async UpdateLeadController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.UpdateLeadService(
        GetParam(req, "leadId"),
        req.body,
        req.user!
      );

      return res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async DeleteLeadController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.DeleteLeadService(
        GetParam(req, "leadId"),
        req.user!
      );

      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async CreateTagController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.CreateTagService(
        req.body.name,
        req.user!
      );

      return res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async GetTagsController(req: Request, res: Response) {
    try {
      const result = await LeadService.GetTagsService();
      return res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async UpdateTagController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.UpdateTagService(
        GetParam(req, "tagId"),
        req.body.name,
        req.user!
      );

      return res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      const status = error.message === "Tag not found"
        ? 404
        : error.message === "Tag already exists"
          ? 409
          : 400;

      return res.status(status).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async DeleteTagController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.DeleteTagService(
        GetParam(req, "tagId"),
        req.user!
      );

      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async AddNoteController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.AddNoteService(
        GetParam(req, "leadId"),
        req.body.message,
        req.user!
      );

      return res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async UpdateNoteController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.UpdateNoteService(
        GetParam(req, "leadId"),
        GetParam(req, "noteId"),
        req.body.message,
        req.user!
      );

      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async DeleteNoteController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.DeleteNoteService(
        GetParam(req, "leadId"),
        GetParam(req, "noteId"),
        req.user!
      );

      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async AssignLeadController(req: AuthenticatedRequest, res: Response) {
    try {
      const { leadId, agentId } = req.body;

      if (
        typeof leadId !== "string" ||
        typeof agentId !== "string" ||
        !leadId.trim() ||
        !agentId.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "leadId and agentId must be valid strings",
        });
      }

      const result = await LeadService.AssignLeadService(
        leadId,
        agentId,
        req.user!
      );

      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async GetAgentsController(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await LeadService.GetAgentsService(req.user!);
      return res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }
}

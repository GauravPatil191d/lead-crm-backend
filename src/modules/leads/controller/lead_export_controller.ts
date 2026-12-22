import { Request, Response } from "express";
import ExcelJS from "exceljs";
import LeadService from "../service/lead_service.js";
import type { AuthPayload } from "../../../middleware/auth_middleware.js";

interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export default class LeadExportController {
  static async ExportExcelController(
    req: AuthenticatedRequest,
    res: Response
  ) {
    try {
      const { leads, fields } = await LeadService.ExportLeadsService(
        req.body,
        req.user!
      );

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Leads");

      worksheet.columns = fields.map((field: string) => ({
        header: field.charAt(0).toUpperCase() + field.slice(1),
        key: field,
        width: 22,
      }));

      for (const lead of leads) {
        const row: Record<string, any> = {};

        for (const field of fields) {
          const value = (lead as any)[field];

          if (field === "assignedTo") {
            row[field] = value?.toString() || "";
          } else if (value instanceof Date) {
            row[field] = value.toISOString();
          } else {
            row[field] = value ?? "";
          }
        }

        worksheet.addRow(row);
      }

      worksheet.getRow(1).font = { bold: true };
      worksheet.views = [{ state: "frozen", ySplit: 1 }];

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="leads.xlsx"'
      );

      await workbook.xlsx.write(res);
      return res.end();
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
}
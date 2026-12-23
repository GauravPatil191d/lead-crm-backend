
import "dotenv/config";

import express from "express";
import cors from "cors";

import { connectDb } from "./config/db.js";

import AuthRouter from "./modules/login/router/auth_router.js";
import UploadRouter from "./service/upload-service/router/upload_router.js";
import AuthMiddleware from "./middleware/auth_middleware.js";
import NewUserRouter from "./modules/user-creation/router/user_router.js";
import UserAuditRouter from "./modules/audits/router/user_audit_router.js";

import LeadRouter from "./modules/leads/router/lead_router.js";
import LeadAssignmentRouter from "./modules/leads/router/lead_assignment_router.js";
import LeadExportRouter from "./modules/leads/router/lead_export_router.js";

const app = express();

const PORT = process.env.PORT || 8000;

const allowedOrigins = [ 
  "https://lead-crm-admin-nu.vercel.app",
  "http://localhost:3000",
  "http://localhost:3001",
];


app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
    ],
  })
);


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({
    message: "Hexar CMS server is running",
  });
});

app.use("/auth", AuthRouter);

app.use(AuthMiddleware.VerifyToken);

app.use("/new-users", NewUserRouter);
app.use("/user-audit", UserAuditRouter);

app.use("/leads", LeadRouter);
app.use("/leads/assignment", LeadAssignmentRouter);
app.use("/leads/export", LeadExportRouter);

app.use("/upload", UploadRouter);

async function startServer() {
  try {
    await connectDb();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error);
    process.exit(1);
  }
}

startServer();

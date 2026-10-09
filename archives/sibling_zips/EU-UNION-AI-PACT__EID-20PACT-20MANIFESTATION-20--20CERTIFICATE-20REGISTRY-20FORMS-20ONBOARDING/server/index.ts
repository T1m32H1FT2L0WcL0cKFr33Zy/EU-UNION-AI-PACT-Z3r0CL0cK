import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  handleGetPages,
  handleAddPage,
  handleGenerateBacklinks,
  handleDeletePage,
} from "./routes/pages";
import {
  handleGetSignatures,
  handleCreateSignature,
  handleVerifyEmail,
  handleVerifyPhone,
  handleDeleteSignature,
} from "./routes/signatures";
import {
  handleGetPartnerships,
  handleCreatePartnership,
  handleGetCertifications,
  handleCreateManifestPact,
  handleGetManifestPacts,
  handleUpdatePartnershipStatus,
} from "./routes/partnerships";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Page management routes
  app.get("/api/pages", handleGetPages);
  app.post("/api/pages", handleAddPage);
  app.post("/api/backlinks/generate", handleGenerateBacklinks);
  app.delete("/api/pages/:id", handleDeletePage);

  // Signature collection routes
  app.get("/api/signatures", handleGetSignatures);
  app.post("/api/signatures", handleCreateSignature);
  app.post("/api/signatures/verify-email", handleVerifyEmail);
  app.post("/api/signatures/verify-phone", handleVerifyPhone);
  app.delete("/api/signatures/:id", handleDeleteSignature);

  // Partnership and certification routes
  app.get("/api/partnerships", handleGetPartnerships);
  app.post("/api/partnerships", handleCreatePartnership);
  app.get("/api/certifications", handleGetCertifications);
  app.post("/api/manifest-pacts", handleCreateManifestPact);
  app.get("/api/manifest-pacts", handleGetManifestPacts);
  app.patch("/api/partnerships/:id/status", handleUpdatePartnershipStatus);

  return app;
}

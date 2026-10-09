import { RequestHandler } from "express";
import {
  BusinessPartnership,
  CreatePartnershipRequest,
  CreatePartnershipResponse,
  GetPartnershipsResponse,
  PartnershipStatus,
  PartnershipType,
  CertificationLevel,
  CertificationFramework,
  ManifestPact,
} from "@shared/partnerships";
import crypto from "crypto";

// In-memory storage (in production, use a database)
let partnerships: BusinessPartnership[] = [];
let manifestPacts: ManifestPact[] = [];

// Certification frameworks
const certificationFrameworks: CertificationFramework[] = [
  {
    id: "basic-resonance",
    name: "Basic Resonance Certification",
    level: "basic",
    description:
      "Entry-level certification for organizations beginning their resonance journey",
    requirements: [
      "Complete EID Pact Manifest",
      "Demonstrate basic transparency practices",
      "Establish quarterly review process",
    ],
    benefits: [
      "Official certification badge",
      "Access to basic networking events",
      "Quarterly newsletter",
    ],
    duration: "3 months",
    cost: "€500",
    prerequisites: ["Valid business registration"],
  },
  {
    id: "advanced-resonance",
    name: "Advanced Resonance Certification",
    level: "advanced",
    description:
      "For organizations with established resonance practices and proven impact",
    requirements: [
      "Complete Basic Certification",
      "Demonstrate measurable impact metrics",
      "Publish transparent progress reports",
      "Peer review validation",
    ],
    benefits: [
      "Advanced certification badge",
      "Access to exclusive events",
      "Mentorship opportunities",
      "Partnership matching service",
    ],
    duration: "6 months",
    cost: "€2,000",
    prerequisites: [
      "Basic Resonance Certification",
      "6+ months operational history",
    ],
  },
  {
    id: "premium-governance",
    name: "Premium Governance Certification",
    level: "premium",
    description:
      "Highest level certification for organizations leading in governance and ethics",
    requirements: [
      "Complete Advanced Certification",
      "External audit validation",
      "Contribute to framework development",
      "Mentor other organizations",
    ],
    benefits: [
      "Premium certification badge",
      "Speaking opportunities",
      "Framework development participation",
      "Revenue sharing opportunities",
    ],
    duration: "12 months",
    cost: "€5,000",
    prerequisites: ["Advanced Certification", "Proven leadership track record"],
  },
];

export const handleGetPartnerships: RequestHandler = (req, res) => {
  const statusCounts: Record<PartnershipStatus, number> = {
    draft: 0,
    submitted: 0,
    under_review: 0,
    approved: 0,
    rejected: 0,
    active: 0,
    terminated: 0,
  };

  const typeCounts: Record<PartnershipType, number> = {
    strategic: 0,
    technology: 0,
    marketing: 0,
    research: 0,
    investment: 0,
    distribution: 0,
  };

  partnerships.forEach((p) => {
    statusCounts[p.status]++;
    typeCounts[p.type]++;
  });

  const response: GetPartnershipsResponse = {
    partnerships,
    totalCount: partnerships.length,
    statusCounts,
    typeCounts,
  };

  res.json(response);
};

export const handleCreatePartnership: RequestHandler = async (req, res) => {
  try {
    const {
      type,
      title,
      organization,
      contactPerson,
      email,
      phone,
      description,
      goals,
      resources,
      timeline,
      benefits,
      requirements,
      certificationLevel,
    }: CreatePartnershipRequest = req.body;

    // Validate input
    if (!title || !organization || !contactPerson || !email || !description) {
      return res.status(400).json({ error: "Required fields missing" });
    }

    // Create new partnership
    const newPartnership: BusinessPartnership = {
      id: crypto.randomUUID(),
      type,
      title,
      organization,
      contactPerson,
      email,
      phone,
      description,
      goals,
      resources,
      timeline,
      benefits,
      requirements,
      certificationLevel,
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      documents: [],
    };

    partnerships.push(newPartnership);

    const response: CreatePartnershipResponse = {
      partnership: newPartnership,
      message: "Partnership proposal created successfully!",
      nextSteps: [
        "Review and complete all required information",
        "Submit for initial review",
        "Schedule partnership discussion meeting",
        "Complete certification requirements if applicable",
      ],
    };

    res.json(response);
  } catch (error) {
    console.error("Error creating partnership:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const handleGetCertifications: RequestHandler = (req, res) => {
  res.json({
    frameworks: certificationFrameworks,
    totalFrameworks: certificationFrameworks.length,
  });
};

export const handleCreateManifestPact: RequestHandler = async (req, res) => {
  try {
    const {
      visionName,
      visionaries,
      essence,
      why,
      realization,
      impact,
      organization,
      email,
      place,
      date,
      confirmed,
    } = req.body;

    if (!visionName || !visionaries || !essence || !confirmed) {
      return res.status(400).json({ error: "Required fields missing" });
    }

    const newManifest: ManifestPact = {
      id: crypto.randomUUID(),
      visionName,
      visionaries,
      essence,
      why,
      realization,
      impact,
      organization,
      email,
      place,
      date,
      confirmed,
      createdAt: new Date().toISOString(),
    };

    manifestPacts.push(newManifest);

    res.json({
      manifest: newManifest,
      message: "EID Pact Manifest submitted successfully!",
      certificateUrl: `/certificates/${newManifest.id}`,
    });
  } catch (error) {
    console.error("Error creating manifest pact:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const handleGetManifestPacts: RequestHandler = (req, res) => {
  res.json({
    manifests: manifestPacts,
    totalCount: manifestPacts.length,
  });
};

export const handleUpdatePartnershipStatus: RequestHandler = (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const partnership = partnerships.find((p) => p.id === id);
    if (!partnership) {
      return res.status(404).json({ error: "Partnership not found" });
    }

    partnership.status = status;
    partnership.updatedAt = new Date().toISOString();

    res.json({
      partnership,
      message: `Partnership status updated to ${status}`,
    });
  } catch (error) {
    console.error("Error updating partnership status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

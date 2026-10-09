export interface BusinessPartnership {
  id: string;
  type: PartnershipType;
  title: string;
  organization: string;
  contactPerson: string;
  email: string;
  phone?: string;
  description: string;
  goals: string;
  resources: string;
  timeline: string;
  benefits: string;
  requirements: string;
  certificationLevel: CertificationLevel;
  status: PartnershipStatus;
  createdAt: string;
  updatedAt: string;
  documents: PartnershipDocument[];
}

export type PartnershipType =
  | "strategic"
  | "technology"
  | "marketing"
  | "research"
  | "investment"
  | "distribution";

export type CertificationLevel =
  | "basic"
  | "advanced"
  | "premium"
  | "enterprise";

export type PartnershipStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "active"
  | "terminated";

export interface PartnershipDocument {
  id: string;
  type: DocumentType;
  name: string;
  url?: string;
  signatureRequired: boolean;
  signed: boolean;
  signedAt?: string;
  signerName?: string;
  signerEmail?: string;
}

export type DocumentType =
  | "nda"
  | "proposal"
  | "contract"
  | "certification"
  | "manifest";

export interface CreatePartnershipRequest {
  type: PartnershipType;
  title: string;
  organization: string;
  contactPerson: string;
  email: string;
  phone?: string;
  description: string;
  goals: string;
  resources: string;
  timeline: string;
  benefits: string;
  requirements: string;
  certificationLevel: CertificationLevel;
}

export interface CreatePartnershipResponse {
  partnership: BusinessPartnership;
  message: string;
  nextSteps: string[];
}

export interface GetPartnershipsResponse {
  partnerships: BusinessPartnership[];
  totalCount: number;
  statusCounts: Record<PartnershipStatus, number>;
  typeCounts: Record<PartnershipType, number>;
}

export interface CertificationFramework {
  id: string;
  name: string;
  level: CertificationLevel;
  description: string;
  requirements: string[];
  benefits: string[];
  duration: string;
  cost: string;
  prerequisites: string[];
}

export interface ManifestPact {
  id: string;
  visionName: string;
  visionaries: string;
  essence: string;
  why: string;
  realization: string;
  impact: string;
  organization: string;
  email: string;
  place: string;
  date: string;
  confirmed: boolean;
  createdAt: string;
}

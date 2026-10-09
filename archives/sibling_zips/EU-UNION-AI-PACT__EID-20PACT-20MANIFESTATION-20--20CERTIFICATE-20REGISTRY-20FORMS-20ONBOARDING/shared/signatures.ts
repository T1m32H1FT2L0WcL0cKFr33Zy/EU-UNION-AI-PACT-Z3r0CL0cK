export interface Signature {
  id: string;
  name: string;
  email: string;
  age: number;
  location: string;
  phoneNumber: string;
  category: SignatureCategory;
  signatureData: string; // Base64 encoded signature image
  createdAt: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  verificationTokenEmail?: string;
  verificationTokenPhone?: string;
}

export type SignatureCategory = 
  | 'gold' 
  | 'red' 
  | 'blue' 
  | 'pink' 
  | 'green' 
  | 'silver';

export interface CreateSignatureRequest {
  name: string;
  email: string;
  age: number;
  location: string;
  phoneNumber: string;
  category: SignatureCategory;
  signatureData: string;
}

export interface CreateSignatureResponse {
  signature: Signature;
  message: string;
  verificationEmailSent: boolean;
  verificationSmsSent: boolean;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface VerifyPhoneRequest {
  token: string;
  code: string;
}

export interface VerificationResponse {
  success: boolean;
  message: string;
  signature?: Signature;
}

export interface GetSignaturesResponse {
  signatures: Signature[];
  totalCount: number;
  verifiedCount: number;
  categoryCounts: Record<SignatureCategory, number>;
}

import { RequestHandler } from "express";
import { 
  Signature, 
  CreateSignatureRequest, 
  CreateSignatureResponse,
  VerifyEmailRequest,
  VerifyPhoneRequest,
  VerificationResponse,
  GetSignaturesResponse,
  SignatureCategory
} from "@shared/signatures";
import crypto from "crypto";

// In-memory storage (in production, use a database)
let signatures: Signature[] = [];

// Mock email sending function
const sendVerificationEmail = async (email: string, token: string): Promise<boolean> => {
  console.log(`[MOCK EMAIL] Sending verification email to ${email} with token: ${token}`);
  // In production, use email service like SendGrid, Nodemailer, etc.
  return true;
};

// Mock SMS sending function  
const sendVerificationSms = async (phone: string, code: string): Promise<boolean> => {
  console.log(`[MOCK SMS] Sending verification code ${code} to ${phone}`);
  // In production, use SMS service like Twilio, AWS SNS, etc.
  return true;
};

export const handleGetSignatures: RequestHandler = (req, res) => {
  const verifiedSignatures = signatures.filter(s => s.emailVerified && s.phoneVerified);
  const categoryCounts: Record<SignatureCategory, number> = {
    gold: 0,
    red: 0,
    blue: 0,
    pink: 0,
    green: 0,
    silver: 0
  };

  verifiedSignatures.forEach(sig => {
    categoryCounts[sig.category]++;
  });

  const response: GetSignaturesResponse = {
    signatures: verifiedSignatures,
    totalCount: signatures.length,
    verifiedCount: verifiedSignatures.length,
    categoryCounts
  };

  res.json(response);
};

export const handleCreateSignature: RequestHandler = async (req, res) => {
  try {
    const { 
      name, 
      email, 
      age, 
      location, 
      phoneNumber, 
      category, 
      signatureData 
    }: CreateSignatureRequest = req.body;

    // Validate input
    if (!name || !email || !age || !location || !phoneNumber || !category || !signatureData) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (age < 1 || age > 120) {
      return res.status(400).json({ error: "Invalid age" });
    }

    if (!['gold', 'red', 'blue', 'pink', 'green', 'silver'].includes(category)) {
      return res.status(400).json({ error: "Invalid category" });
    }

    // Check if email already exists
    const existingSignature = signatures.find(s => s.email === email);
    if (existingSignature) {
      return res.status(409).json({ error: "Email already used for signature" });
    }

    // Generate verification tokens
    const emailToken = crypto.randomBytes(32).toString('hex');
    const phoneCode = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code

    // Create signature
    const newSignature: Signature = {
      id: crypto.randomUUID(),
      name,
      email,
      age,
      location,
      phoneNumber,
      category,
      signatureData,
      createdAt: new Date().toISOString(),
      emailVerified: false,
      phoneVerified: false,
      verificationTokenEmail: emailToken,
      verificationTokenPhone: phoneCode
    };

    signatures.push(newSignature);

    // Send verification email and SMS
    const emailSent = await sendVerificationEmail(email, emailToken);
    const smsSent = await sendVerificationSms(phoneNumber, phoneCode);

    const response: CreateSignatureResponse = {
      signature: {
        ...newSignature,
        verificationTokenEmail: undefined, // Don't send tokens back
        verificationTokenPhone: undefined
      },
      message: "Signature created! Please check your email and phone for verification.",
      verificationEmailSent: emailSent,
      verificationSmsSent: smsSent
    };

    res.json(response);
  } catch (error) {
    console.error("Error creating signature:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const handleVerifyEmail: RequestHandler = (req, res) => {
  try {
    const { token }: VerifyEmailRequest = req.body;

    if (!token) {
      return res.status(400).json({ error: "Token is required" });
    }

    const signature = signatures.find(s => s.verificationTokenEmail === token);
    if (!signature) {
      return res.status(404).json({ error: "Invalid or expired token" });
    }

    signature.emailVerified = true;
    signature.verificationTokenEmail = undefined;

    const response: VerificationResponse = {
      success: true,
      message: "Email verified successfully!",
      signature: {
        ...signature,
        verificationTokenPhone: undefined
      }
    };

    res.json(response);
  } catch (error) {
    console.error("Error verifying email:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const handleVerifyPhone: RequestHandler = (req, res) => {
  try {
    const { token, code }: VerifyPhoneRequest = req.body;

    if (!token || !code) {
      return res.status(400).json({ error: "Token and code are required" });
    }

    const signature = signatures.find(s => s.id === token);
    if (!signature) {
      return res.status(404).json({ error: "Invalid signature ID" });
    }

    if (signature.verificationTokenPhone !== code) {
      return res.status(400).json({ error: "Invalid verification code" });
    }

    signature.phoneVerified = true;
    signature.verificationTokenPhone = undefined;

    const response: VerificationResponse = {
      success: true,
      message: "Phone verified successfully! Signature is now complete.",
      signature: {
        ...signature,
        verificationTokenEmail: undefined,
        verificationTokenPhone: undefined
      }
    };

    res.json(response);
  } catch (error) {
    console.error("Error verifying phone:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const handleDeleteSignature: RequestHandler = (req, res) => {
  try {
    const { id } = req.params;

    const signatureIndex = signatures.findIndex(s => s.id === id);
    if (signatureIndex === -1) {
      return res.status(404).json({ error: "Signature not found" });
    }

    signatures.splice(signatureIndex, 1);
    res.json({ message: "Signature deleted successfully" });
  } catch (error) {
    console.error("Error deleting signature:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

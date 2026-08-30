import { z } from "zod";
import { uploadPolicy } from "@/config/uploadPolicy";

export const documentUploadSchema = z.object({
  onboardingId: z.string().min(1),
  documentType: z.string().min(1),
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().positive().max(uploadPolicy.maxUploadSizeMb * 1024 * 1024)
});


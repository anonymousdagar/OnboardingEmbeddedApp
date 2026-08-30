import { z } from "zod";

export const clientRegistrationSchema = z.object({
  company: z.object({
    companyName: z.string().min(1, "Company name is required"),
    website: z.string().url().optional().or(z.literal("")),
    industry: z.string().min(1, "Industry is required"),
    companySize: z.string().min(1, "Company size is required"),
    country: z.string().min(1, "Country is required"),
    state: z.string().min(1, "State is required"),
    city: z.string().min(1, "City is required"),
    address: z.string().min(5, "Address is required")
  }),
  primaryContact: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Enter a valid email"),
    phone: z.string().min(7, "Enter a valid phone number"),
    designation: z.string().min(1, "Designation is required")
  }),
  business: z.object({
    companyRegistrationNumber: z.string().optional(),
    taxNumber: z.string().optional(),
    preferredCommunicationMethod: z.string().min(1, "Communication method is required")
  }),
  services: z.array(z.string()).min(1, "Select at least one service"),
  requirements: z.object({
    projectName: z.string().min(1, "Project name is required"),
    projectDescription: z.string().min(10, "Project description is required"),
    currentTechnologyStack: z.string().optional(),
    microsoft365TenantAvailable: z.boolean(),
    sharePointAvailable: z.boolean(),
    estimatedUsers: z.coerce.number().min(1),
    expectedTimeline: z.string().min(1, "Timeline is required"),
    approximateBudget: z.string().optional(),
    requiredIntegrations: z.string().optional(),
    existingSystem: z.string().optional(),
    supportRequirements: z.string().optional()
  })
});

export type ClientRegistrationInput = z.infer<typeof clientRegistrationSchema>;


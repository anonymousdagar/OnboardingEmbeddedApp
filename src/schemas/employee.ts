import { z } from "zod";

export const employeePersonalDetailsSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  middleName: z.string().optional(),
  lastName: z.string().min(1, "Last name is required"),
  personalEmail: z.string().email("Enter a valid email"),
  mobileNumber: z.string().min(7, "Enter a valid mobile number"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  country: z.string().min(1, "Country is required"),
  postalCode: z.string().min(3, "Postal code is required")
});

export const employeeProfessionalDetailsSchema = z.object({
  proposedDesignation: z.string().min(1, "Proposed designation is required"),
  department: z.string().min(1, "Department is required"),
  currentDesignation: z.string().optional(),
  totalExperience: z.coerce.number().min(0),
  keySkills: z.string().min(2, "Key skills are required"),
  previousCompany: z.string().optional(),
  highestQualification: z.string().min(1, "Qualification is required"),
  linkedInUrl: z.string().url().optional().or(z.literal("")),
  portfolioUrl: z.string().url().optional().or(z.literal(""))
});

export const emergencyContactSchema = z.object({
  name: z.string().min(1, "Emergency contact is required"),
  relationship: z.string().min(1, "Relationship is required"),
  phone: z.string().min(7, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email")
});

export const employeeRegistrationSchema = z.object({
  personal: employeePersonalDetailsSchema,
  professional: employeeProfessionalDetailsSchema,
  emergencyContact: emergencyContactSchema
});

export type EmployeeRegistrationInput = z.infer<typeof employeeRegistrationSchema>;


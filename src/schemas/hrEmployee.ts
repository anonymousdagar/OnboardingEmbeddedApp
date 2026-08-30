import { z } from "zod";

export const createEmployeeSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  portalUsername: z
    .string()
    .min(3, "Portal username is required")
    .regex(/^[a-zA-Z0-9._-]+$/, "Use letters, numbers, dot, dash, or underscore only"),
  employeeEmail: z.string().min(1, "Employee email is required").email("Enter a valid email address"),
  department: z.string().min(1, "Department is required"),
  designation: z.string().min(1, "Designation is required"),
  joiningDate: z.string().min(1, "Joining date is required"),
  managerEmail: z.string().email("Enter a valid email address").optional().or(z.literal("")),
  onboardingNotes: z.string().optional()
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;

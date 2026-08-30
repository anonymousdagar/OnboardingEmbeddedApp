import { z } from "zod";
import { clientStatuses, employeeStatuses } from "@/types/workflow";

export const onboardingIdSchema = z.string().regex(/^(EMP|CLI)-\d{4}-\d{5}$/);
export const employeeStatusSchema = z.enum(employeeStatuses);
export const clientStatusSchema = z.enum(clientStatuses);


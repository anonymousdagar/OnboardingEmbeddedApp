import { EmployeeRegistrationWizard } from "@/components/employee/EmployeeRegistrationWizard";
import { requirePortalRole } from "@/services/auth/session";

export default async function EmployeeOnboardingPage() {
  await requirePortalRole(["Applicant", "Employee"]);
  return <EmployeeRegistrationWizard />;
}

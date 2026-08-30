import { connection } from "next/server";
import { ApplicantDashboard } from "@/components/applicant/ApplicantDashboard";

export default async function ApplicantDashboardPage() {
  await connection();
  return <ApplicantDashboard persona="applicant" />;
}

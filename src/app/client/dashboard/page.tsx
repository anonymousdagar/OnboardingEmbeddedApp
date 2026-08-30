import Link from "next/link";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";

export default function ClientApplicantDashboardPage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader title="Client dashboard is on hold" description="Client-related activity is hidden for now. Employee onboarding remains available after HR creates a portal user." />
        <Button asChild className="mt-6">
          <Link href="/">Back home</Link>
        </Button>
      </section>
    </main>
  );
}

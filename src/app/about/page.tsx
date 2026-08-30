import Image from "next/image";
import { Navbar } from "@/components/common/Navbar";
import { PageHeader } from "@/components/common/PageHeader";

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div>
          <PageHeader
            title="About This Portal"
            description="This onboarding portal is the controlled front door for employee onboarding. HR creates a portal-local username and password first, then employees complete profile, document, policy, and training activities inside the portal."
          />
          <div className="mt-8 space-y-4 text-sm leading-7 text-muted-foreground">
            <p>Employees use portal credentials sent by HR to sign in, complete required profile fields, upload documents, respond to information requests, and track onboarding progress.</p>
            <p>Internal reviewers use protected HR areas to create portal users, verify details, review documents, request information, and complete approvals.</p>
          </div>
        </div>
        <Image
          src="/images/onboarding-portal-hero.png"
          alt="Onboarding portal visual showing secure document and progress workflows"
          width={1792}
          height={1024}
          className="aspect-[16/10] w-full rounded-lg border object-cover shadow-lg"
        />
      </section>
    </main>
  );
}

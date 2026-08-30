import Link from "next/link";
import { FileCheck2, ShieldCheck, UserRoundCheck } from "lucide-react";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";

const portalServices = [
  {
    title: "Employee onboarding",
    description: "Complete profile details, upload documents, finish policies and training, and follow review status after HR creates a portal user.",
    href: "/login",
    icon: UserRoundCheck
  },
  {
    title: "HR account control",
    description: "HR creates portal-local usernames and passwords before employees can enter the onboarding workspace.",
    href: "/login",
    icon: ShieldCheck
  },
  {
    title: "Document and approval tracking",
    description: "Track document status, review progress, requested information, and final activation milestones.",
    href: "/login",
    icon: FileCheck2
  }
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader title="Portal Services" description="This portal currently supports HR-managed employee onboarding. Client onboarding is on hold." />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {portalServices.map((service) => {
            const Icon = service.icon;
            return (
              <article key={service.title} className="rounded-lg border bg-white p-5 shadow-sm">
                <Icon className="h-8 w-8 text-primary" />
                <h2 className="mt-5 text-lg font-semibold">{service.title}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{service.description}</p>
                <Button asChild className="mt-5" variant="outline">
                  <Link href={service.href}>Open</Link>
                </Button>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

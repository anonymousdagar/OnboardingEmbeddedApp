import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, ShieldCheck, UserRoundCheck } from "lucide-react";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";

const portalSteps = [
  "Sign in with portal credentials sent by HR",
  "Update your employee profile",
  "Upload required documents",
  "Complete policies, training, and approvals"
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="mx-auto grid min-h-[calc(100vh-72px)] max-w-7xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div className="space-y-7">
          <div className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">Onboarding Portal</p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-normal text-foreground sm:text-5xl lg:text-6xl">Employee onboarding starts after HR creates your account.</h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              Use the portal username and password sent to your email to sign in, update your profile, upload required documents, finish training, and track each onboarding milestone.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/login">
                Login to Portal <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/about">About Portal</Link>
            </Button>
          </div>
          <div className="grid gap-3">
            {portalSteps.map((step) => (
              <div key={step} className="flex items-center gap-3 rounded-md border bg-white px-4 py-3 shadow-sm">
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                <span className="text-sm font-medium">{step}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Image
            src="/images/onboarding-portal-hero.png"
            alt="Secure onboarding portal with profile, document, and approval progress panels"
            width={1792}
            height={1024}
            priority
            className="aspect-[16/10] w-full rounded-lg border object-cover object-center shadow-xl"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border bg-white p-4">
              <UserRoundCheck className="mb-4 h-7 w-7 text-primary" />
              <h2 className="font-semibold">Employee workspace</h2>
              <p className="mt-2 text-sm text-muted-foreground">Profile updates, documents, policies, training, and onboarding status.</p>
            </div>
            <div className="rounded-lg border bg-white p-4">
              <ShieldCheck className="mb-4 h-7 w-7 text-secondary" />
              <h2 className="font-semibold">HR controlled access</h2>
              <p className="mt-2 text-sm text-muted-foreground">Only HR can create portal-local employee accounts and send onboarding credentials.</p>
            </div>
          </div>
          <div className="rounded-lg border bg-white p-4">
            <ShieldCheck className="mb-3 h-6 w-6 text-primary" />
            <p className="text-sm text-muted-foreground">Employees stay inside this portal. SharePoint access is mediated by server-side APIs.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";
import Image from "next/image";
import { LockKeyhole } from "lucide-react";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";

export default function GetStartedPage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="space-y-6">
          <PageHeader title="Access is created by HR" description="Employee onboarding no longer starts from a public self-service page. HR creates the portal user first, then a username and password are sent by email." />
          <Image
            src="/images/onboarding-portal-hero.png"
            alt="Onboarding progress workspace"
            width={1792}
            height={1024}
            className="aspect-[16/10] w-full rounded-lg border object-cover shadow-lg"
          />
        </div>
        <div className="grid content-center gap-4">
          <article className="rounded-lg border bg-white p-5 shadow-sm">
            <LockKeyhole className="h-8 w-8 text-primary" />
            <h2 className="mt-5 text-2xl font-semibold">Use your HR-issued credentials</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">If HR has created your account, sign in to complete profile updates, document uploads, policies, and training.</p>
            <Button asChild className="mt-6">
              <Link href="/login">Go to login</Link>
            </Button>
          </article>
        </div>
      </section>
    </main>
  );
}

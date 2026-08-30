import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto grid min-h-screen max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div className="flex items-center">
          <section className="w-full rounded-lg border bg-white p-5 shadow-sm sm:p-7">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary">
              <ArrowLeft className="h-4 w-4" /> Back to portal
            </Link>
            <div className="mt-8 space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <LockKeyhole className="h-5 w-5" />
              </div>
              <h1 className="text-3xl font-semibold tracking-normal">Sign in to onboarding</h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Use the portal username and password sent by HR, or sign in as HR to create and manage employee onboarding records.
              </p>
            </div>
            <LoginForm />
          </section>
        </div>

        <aside className="hidden items-center lg:flex">
          <div className="w-full space-y-4">
            <Image
              src="/images/onboarding-portal-hero.png"
              alt="Secure onboarding portal workspace"
              width={1792}
              height={1024}
              priority
              className="aspect-[16/10] w-full rounded-lg border object-cover shadow-xl"
            />
            <div className="rounded-lg border bg-white p-4 shadow-sm">
              <ShieldCheck className="mb-3 h-6 w-6 text-primary" />
              <h2 className="font-semibold">Secure portal access</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Employee login is portal-local. It does not require creating a Microsoft Entra user or granting direct SharePoint access.
              </p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

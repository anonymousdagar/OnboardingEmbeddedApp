import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, LockKeyhole, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto grid min-h-screen max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div className="flex items-center">
          <section className="w-full rounded-lg border bg-white p-5 shadow-sm sm:p-7">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary">
              <ArrowLeft className="h-4 w-4" /> Back to portal
            </Link>
            <div className="mt-8 space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                <UserPlus className="h-5 w-5" />
              </div>
              <h1 className="text-3xl font-semibold tracking-normal">Registration is managed by HR</h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Portal users are created by HR. Once HR creates your record, a username and temporary password are sent to your email and you can sign in to complete onboarding.
              </p>
            </div>
            <div className="mt-7 rounded-lg border bg-muted/40 p-4">
              <LockKeyhole className="h-6 w-6 text-primary" />
              <p className="mt-3 text-sm font-medium">Self-registration is turned off.</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Ask HR to create your portal user if you have not received credentials.</p>
              <Button asChild className="mt-5">
                <Link href="/login">Go to login</Link>
              </Button>
            </div>
          </section>
        </div>
        <aside className="hidden items-center lg:flex">
          <Image
            src="/images/onboarding-portal-hero.png"
            alt="Secure onboarding portal account creation"
            width={1792}
            height={1024}
            priority
            className="aspect-[16/10] w-full rounded-lg border object-cover shadow-xl"
          />
        </aside>
      </section>
    </main>
  );
}

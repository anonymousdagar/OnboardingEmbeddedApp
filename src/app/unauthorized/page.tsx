import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";

export default async function UnauthorizedPage({ searchParams }: { searchParams: Promise<{ role?: string; required?: string }> }) {
  const params = await searchParams;
  const role = params.role ?? "none";
  const required = params.required ?? "HR";

  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <ShieldAlert className="h-9 w-9 text-destructive" />
          <h1 className="mt-5 text-3xl font-semibold">You do not have access to this area</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your portal sign-in worked, but this page requires one of these roles: {required}. Your current portal role is: {role}.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/login">Login again</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Back home</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

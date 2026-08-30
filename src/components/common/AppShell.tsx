import Link from "next/link";
import { FileText, Gauge, GraduationCap, ListChecks, Settings, ShieldCheck, UserPlus, Users } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { requirePortalRole } from "@/services/auth/session";

const navItems = [
  { href: "/hr/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/hr/employees/new", label: "Create Employee", icon: UserPlus },
  { href: "/hr/employee-applications", label: "Employee Applications", icon: Users },
  { href: "/hr/approvals", label: "Approvals", icon: ListChecks },
  { href: "/hr/documents", label: "Documents", icon: FileText },
  { href: "/hr/policies", label: "Policies", icon: ShieldCheck },
  { href: "/hr/training", label: "Training", icon: GraduationCap },
  { href: "/hr/configuration", label: "Configuration", icon: Settings }
];

export async function AppShell({ children }: { children: React.ReactNode }) {
  const principal = await requirePortalRole(["HR", "HR Manager", "Administrator", "Super Administrator"]);

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <aside className="hidden min-h-screen w-72 border-r bg-white p-4 lg:block">
          <Link href="/" className="block px-3 py-3 text-lg font-semibold">
            EOS Admin
          </Link>
          <nav className="mt-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="flex h-16 items-center justify-between border-b bg-white px-4 lg:px-8">
            <Link href="/" className="font-semibold lg:hidden">
              EOS
            </Link>
            <div className="flex items-center gap-3">
              <div className="text-sm text-muted-foreground">{principal.displayName}</div>
              <LogoutButton />
            </div>
          </header>
          <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

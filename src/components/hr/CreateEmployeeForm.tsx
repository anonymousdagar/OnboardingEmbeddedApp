"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, KeyRound, Mail, UserPlus } from "lucide-react";
import { useForm, type FieldErrors, type Path } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createEmployeeSchema, type CreateEmployeeInput } from "@/schemas/hrEmployee";

type FieldConfig = {
  name: Path<CreateEmployeeInput>;
  label: string;
  type?: string;
  required?: boolean;
};

const fields: FieldConfig[] = [
  { name: "firstName", label: "First name", required: true },
  { name: "lastName", label: "Last name", required: true },
  { name: "portalUsername", label: "Portal username", required: true },
  { name: "employeeEmail", label: "Employee email", type: "email", required: true },
  { name: "department", label: "Department", required: true },
  { name: "designation", label: "Designation", required: true },
  { name: "joiningDate", label: "Joining date", type: "date", required: true },
  { name: "managerEmail", label: "Manager email", type: "email" },
  { name: "onboardingNotes", label: "Onboarding notes" }
];

export function CreateEmployeeForm() {
  const [createdEmployee, setCreatedEmployee] = useState<{ username: string; email: string; password: string; onboardingId?: string; emailSent?: boolean } | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<CreateEmployeeInput>({
    resolver: zodResolver(createEmployeeSchema),
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      portalUsername: "",
      employeeEmail: "",
      department: "",
      designation: "",
      joiningDate: "",
      managerEmail: "",
      onboardingNotes: ""
    }
  });

  function onSubmit(values: CreateEmployeeInput) {
    return createPortalUser(values);
  }

  async function createPortalUser(values: CreateEmployeeInput) {
    setCreateError(null);
    const response = await fetch("/api/hr/portal-users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });

    const body = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      user?: { username: string; email: string; temporaryPassword: string; onboardingId?: string; emailSent?: boolean };
    } | null;

    if (!response.ok || !body?.ok || !body.user) {
      setCreatedEmployee(null);
      setCreateError(body?.error ?? "Unable to create portal user.");
      return;
    }

    setCreatedEmployee({
      username: body.user.username,
      email: body.user.email,
      password: body.user.temporaryPassword,
      onboardingId: body.user.onboardingId,
      emailSent: body.user.emailSent
    });
    reset();
  }

  return (
    <section className="rounded-lg border bg-white p-5 shadow-sm">
      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name} className={field.name === "onboardingNotes" ? "space-y-2 sm:col-span-2" : "space-y-2"}>
              <RequiredLabel htmlFor={field.name} required={field.required}>
                {field.label}
              </RequiredLabel>
              <Input id={field.name} type={field.type ?? "text"} placeholder={field.label} aria-invalid={Boolean(getError(errors, field.name))} {...register(field.name)} />
              <FieldError message={getError(errors, field.name)?.message} />
            </div>
          ))}
        </div>

        {createdEmployee ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">{createdEmployee.emailSent ? "Portal user created and credentials email sent." : "Portal user created."}</p>
                <p className="mt-1">Username: {createdEmployee.username}</p>
                <p className="mt-1">Delivery email: {createdEmployee.email}</p>
                <p className="mt-1">Temporary password: {createdEmployee.password}</p>
                {createdEmployee.onboardingId ? <p className="mt-1">Onboarding ID: {createdEmployee.onboardingId}</p> : null}
                <p className="mt-2 text-emerald-800">This is a portal-local account only. It does not create an Entra ID user or a SharePoint user.</p>
              </div>
            </div>
          </div>
        ) : null}

        {createError ? <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-destructive">{createError}</div> : null}

        <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Button asChild type="button" variant="outline">
            <Link href="/hr/employee-applications">View applications</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <UserPlus className="h-4 w-4" /> Create portal user and send credentials
          </Button>
        </div>
      </form>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border bg-muted/40 p-4">
          <Mail className="h-5 w-5 text-primary" />
          <p className="mt-3 text-sm font-medium">Send credentials</p>
          <p className="mt-2 text-sm text-muted-foreground">Employee receives the portal username and temporary password at the email entered above.</p>
        </div>
        <div className="rounded-md border bg-muted/40 p-4">
          <KeyRound className="h-5 w-5 text-primary" />
          <p className="mt-3 text-sm font-medium">Portal-only access</p>
          <p className="mt-2 text-sm text-muted-foreground">This login is separate from Microsoft Entra and SharePoint permissions.</p>
        </div>
      </div>
    </section>
  );
}

function RequiredLabel({ htmlFor, required, children }: { htmlFor: string; required?: boolean; children: React.ReactNode }) {
  return (
    <Label htmlFor={htmlFor}>
      {children}
      {required ? <span className="text-destructive"> *</span> : null}
    </Label>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm font-medium text-destructive">{message}</p> : null;
}

function getError(errors: FieldErrors<CreateEmployeeInput>, path: Path<CreateEmployeeInput>) {
  return path.split(".").reduce<unknown>((current, key) => (current && typeof current === "object" ? (current as Record<string, unknown>)[key] : undefined), errors) as
    | { message?: string }
    | undefined;
}

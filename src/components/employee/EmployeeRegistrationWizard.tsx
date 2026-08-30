"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { useForm, type FieldErrors, type Path } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/common/PageHeader";
import { DocumentUploader } from "@/components/onboarding/DocumentUploader";
import { OnboardingTimeline } from "@/components/onboarding/OnboardingTimeline";
import { employeeRegistrationSchema, type EmployeeRegistrationInput } from "@/schemas/employee";

const steps = ["Personal Details", "Professional Details", "Emergency Contact", "Documents", "Review"];
const stepFields: Record<number, Path<EmployeeRegistrationInput>[]> = {
  0: ["personal.firstName", "personal.lastName", "personal.personalEmail", "personal.mobileNumber", "personal.dateOfBirth", "personal.address", "personal.city", "personal.state", "personal.country", "personal.postalCode"],
  1: ["professional.proposedDesignation", "professional.department", "professional.totalExperience", "professional.keySkills", "professional.highestQualification"],
  2: ["emergencyContact.name", "emergencyContact.relationship", "emergencyContact.phone", "emergencyContact.email"],
  3: [],
  4: []
};

export function EmployeeRegistrationWizard() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const currentStep = steps[step];
  const {
    register,
    trigger,
    formState: { errors, isSubmitting }
  } = useForm<EmployeeRegistrationInput>({
    resolver: zodResolver(employeeRegistrationSchema),
    mode: "onBlur",
    defaultValues: {
      personal: {
        firstName: "",
        middleName: "",
        lastName: "",
        personalEmail: "",
        mobileNumber: "",
        dateOfBirth: "",
        address: "",
        city: "",
        state: "",
        country: "",
        postalCode: ""
      },
      professional: {
        proposedDesignation: "",
        department: "",
        currentDesignation: "",
        totalExperience: 0,
        keySkills: "",
        previousCompany: "",
        highestQualification: "",
        linkedInUrl: "",
        portfolioUrl: ""
      },
      emergencyContact: {
        name: "",
        relationship: "",
        phone: "",
        email: ""
      }
    }
  });

  async function goNext() {
    const valid = await trigger(stepFields[step], { shouldFocus: true });
    if (!valid) {
      return;
    }
    if (step === steps.length - 1) {
      setSubmitted(true);
      return;
    }
    setStep((value) => Math.min(steps.length - 1, value + 1));
  }

  if (submitted) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
        <section className="mt-8 rounded-lg border bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Submitted</p>
          <h1 className="mt-3 text-3xl font-semibold">Your application has been submitted successfully.</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Mock application number: <span className="font-semibold text-foreground">EMP-2026-00003</span>
          </p>
          <div className="mt-8">
            <OnboardingTimeline
              steps={[
                { label: "Registration Submitted", state: "done" },
                { label: "HR Review", state: "current" },
                { label: "Policy Acceptance", state: "upcoming" },
                { label: "Training", state: "upcoming" },
                { label: "Verification", state: "upcoming" },
                { label: "Final Approval", state: "upcoming" },
                { label: "Completed", state: "upcoming" }
              ]}
            />
          </div>
        </section>
      </main>
    );
  }

  return (
    <form className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary">
        <ArrowLeft className="h-4 w-4" /> Back home
      </Link>
      <div className="mt-8">
        <PageHeader title="Employee onboarding" description="Complete the required details to start your employee onboarding request." />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-lg border bg-white p-4">
          <ol className="space-y-2">
            {steps.map((label, index) => (
              <li key={label} className={index === step ? "rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground" : "px-3 py-2 text-sm text-muted-foreground"}>
                {label}
              </li>
            ))}
          </ol>
        </aside>
        <section className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold">{currentStep}</h2>
          <div className="mt-6">
            {currentStep === "Documents" ? <DocumentUploader /> : currentStep === "Review" ? <ReviewPanel errors={errors} /> : <EmployeeFormFields step={currentStep} register={register} errors={errors} />}
          </div>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button type="button" variant="outline" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
              <ArrowLeft className="h-4 w-4" /> Previous
            </Button>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="button" variant="outline">
                <Save className="h-4 w-4" /> Save Draft
              </Button>
              <Button type="button" onClick={goNext} disabled={isSubmitting}>
                {step === steps.length - 1 ? "Submit" : "Next"} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}

type FieldConfig = {
  name: Path<EmployeeRegistrationInput>;
  label: string;
  type?: string;
  required?: boolean;
};

function EmployeeFormFields({
  step,
  register,
  errors
}: {
  step: string;
  register: ReturnType<typeof useForm<EmployeeRegistrationInput>>["register"];
  errors: FieldErrors<EmployeeRegistrationInput>;
}) {
  const fields =
    step === "Personal Details"
      ? [
          { name: "personal.firstName", label: "First Name", required: true },
          { name: "personal.middleName", label: "Middle Name" },
          { name: "personal.lastName", label: "Last Name", required: true },
          { name: "personal.personalEmail", label: "Personal Email", type: "email", required: true },
          { name: "personal.mobileNumber", label: "Mobile Number", required: true },
          { name: "personal.dateOfBirth", label: "Date of Birth", type: "date", required: true },
          { name: "personal.address", label: "Address", required: true },
          { name: "personal.city", label: "City", required: true },
          { name: "personal.state", label: "State", required: true },
          { name: "personal.country", label: "Country", required: true },
          { name: "personal.postalCode", label: "Postal Code", required: true }
        ]
      : step === "Professional Details"
        ? [
            { name: "professional.proposedDesignation", label: "Proposed Designation", required: true },
            { name: "professional.department", label: "Department", required: true },
            { name: "professional.currentDesignation", label: "Current Designation" },
            { name: "professional.totalExperience", label: "Total Experience", type: "number", required: true },
            { name: "professional.keySkills", label: "Key Skills", required: true },
            { name: "professional.previousCompany", label: "Previous Company" },
            { name: "professional.highestQualification", label: "Highest Qualification", required: true },
            { name: "professional.linkedInUrl", label: "LinkedIn URL", type: "url" },
            { name: "professional.portfolioUrl", label: "Portfolio URL", type: "url" }
          ]
        : step === "Emergency Contact"
          ? [
              { name: "emergencyContact.name", label: "Name", required: true },
              { name: "emergencyContact.relationship", label: "Relationship", required: true },
              { name: "emergencyContact.phone", label: "Phone", required: true },
              { name: "emergencyContact.email", label: "Email", type: "email", required: true }
            ]
          : [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(fields as FieldConfig[]).map((field) => (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name}>
            {field.label}
            {field.required ? <span className="text-destructive"> *</span> : null}
          </Label>
          <Input id={field.name} type={field.type ?? "text"} placeholder={field.label} aria-invalid={Boolean(getError(errors, field.name))} {...register(field.name)} />
          <FieldError message={getError(errors, field.name)?.message} />
        </div>
      ))}
    </div>
  );
}

function ReviewPanel({ errors }: { errors: FieldErrors<EmployeeRegistrationInput> }) {
  const hasErrors = Object.keys(errors).length > 0;
  return (
    <div className="rounded-lg border bg-muted/40 p-4 text-sm">
      <p className="font-medium">{hasErrors ? "Some required details still need attention." : "Your employee onboarding draft is ready for validation."}</p>
      <p className="mt-2 text-muted-foreground">Use Previous to review each step before submitting.</p>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm font-medium text-destructive">{message}</p> : null;
}

function getError(errors: FieldErrors<EmployeeRegistrationInput>, path: Path<EmployeeRegistrationInput>) {
  return path.split(".").reduce<unknown>((current, key) => (current && typeof current === "object" ? (current as Record<string, unknown>)[key] : undefined), errors) as
    | { message?: string }
    | undefined;
}

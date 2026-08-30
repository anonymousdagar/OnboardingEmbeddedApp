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
import { Textarea } from "@/components/ui/textarea";
import { clientRegistrationSchema, type ClientRegistrationInput } from "@/schemas/client";

const steps = ["Company", "Primary Contact", "Services", "Requirements", "Documents", "Review"];
const serviceOptions = ["SharePoint Development", "SPFx Development", "Power Automate", "Power Apps", "Microsoft 365 Consulting", "Microsoft Graph", "Azure Functions", "Azure Integration", "SharePoint Migration", "Document Management", "Workflow Automation", "Teams Integration", "Other"];
const stepFields: Record<number, Path<ClientRegistrationInput>[]> = {
  0: ["company.companyName", "company.industry", "company.companySize", "company.country", "company.state", "company.city", "company.address"],
  1: ["primaryContact.firstName", "primaryContact.lastName", "primaryContact.email", "primaryContact.phone", "primaryContact.designation"],
  2: ["services"],
  3: ["requirements.projectName", "requirements.projectDescription", "requirements.estimatedUsers", "requirements.expectedTimeline"],
  4: [],
  5: []
};

export function ClientRegistrationWizard() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const currentStep = steps[step];
  const {
    register,
    trigger,
    formState: { errors, isSubmitting }
  } = useForm<ClientRegistrationInput>({
    resolver: zodResolver(clientRegistrationSchema),
    mode: "onBlur",
    defaultValues: {
      company: {
        companyName: "",
        website: "",
        industry: "",
        companySize: "",
        country: "",
        state: "",
        city: "",
        address: ""
      },
      primaryContact: {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        designation: ""
      },
      business: {
        companyRegistrationNumber: "",
        taxNumber: "",
        preferredCommunicationMethod: "Email"
      },
      services: [],
      requirements: {
        projectName: "",
        projectDescription: "",
        currentTechnologyStack: "",
        microsoft365TenantAvailable: false,
        sharePointAvailable: false,
        estimatedUsers: 1,
        expectedTimeline: "",
        approximateBudget: "",
        requiredIntegrations: "",
        existingSystem: "",
        supportRequirements: ""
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
          <h1 className="mt-3 text-3xl font-semibold">Your client onboarding request has been submitted successfully.</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Mock request number: <span className="font-semibold text-foreground">CLI-2026-00002</span>
          </p>
          <div className="mt-8">
            <OnboardingTimeline
              steps={[
                { label: "Registration Submitted", state: "done" },
                { label: "Internal Review", state: "current" },
                { label: "Agreement Acceptance", state: "upcoming" },
                { label: "Orientation", state: "upcoming" },
                { label: "Final Approval", state: "upcoming" },
                { label: "Client Activated", state: "upcoming" }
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
        <PageHeader title="Client onboarding" description="Submit your company details and project requirements to start client onboarding." />
      </div>
      <div className="mt-8 rounded-lg border bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {steps.map((label, index) => (
            <span key={label} className={index === step ? "rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground" : "rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground"}>
              {label}
            </span>
          ))}
        </div>
        <h2 className="mt-8 text-xl font-semibold">{currentStep}</h2>
        <div className="mt-6">
          {currentStep === "Services" ? (
            <ServiceSelection register={register} error={errors.services?.message} />
          ) : currentStep === "Documents" ? (
            <DocumentUploader />
          ) : currentStep === "Review" ? (
            <ReviewPanel errors={errors} />
          ) : (
            <ClientFormFields step={currentStep} register={register} errors={errors} />
          )}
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
      </div>
    </form>
  );
}

function ServiceSelection({
  register,
  error
}: {
  register: ReturnType<typeof useForm<ClientRegistrationInput>>["register"];
  error?: string;
}) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {serviceOptions.map((service) => (
          <label key={service} className="flex min-h-12 items-center gap-3 rounded-md border px-3 text-sm font-medium">
            <input type="checkbox" value={service} className="h-4 w-4" {...register("services")} />
            {service}
          </label>
        ))}
      </div>
      <FieldError message={error} />
    </>
  );
}

type FieldConfig = {
  name: Path<ClientRegistrationInput>;
  label: string;
  type?: string;
  textarea?: boolean;
};

function ClientFormFields({
  step,
  register,
  errors
}: {
  step: string;
  register: ReturnType<typeof useForm<ClientRegistrationInput>>["register"];
  errors: FieldErrors<ClientRegistrationInput>;
}) {
  const fields =
    step === "Company"
      ? [
          { name: "company.companyName", label: "Company Name" },
          { name: "company.website", label: "Website", type: "url" },
          { name: "company.industry", label: "Industry" },
          { name: "company.companySize", label: "Company Size" },
          { name: "company.country", label: "Country" },
          { name: "company.state", label: "State" },
          { name: "company.city", label: "City" },
          { name: "company.address", label: "Address" }
        ]
      : step === "Primary Contact"
        ? [
            { name: "primaryContact.firstName", label: "First Name" },
            { name: "primaryContact.lastName", label: "Last Name" },
            { name: "primaryContact.email", label: "Email", type: "email" },
            { name: "primaryContact.phone", label: "Phone" },
            { name: "primaryContact.designation", label: "Designation" },
            { name: "business.companyRegistrationNumber", label: "Company Registration Number" },
            { name: "business.taxNumber", label: "GST / Tax Number" }
          ]
        : step === "Requirements"
          ? [
              { name: "requirements.projectName", label: "Project Name" },
              { name: "requirements.projectDescription", label: "Project Description", textarea: true },
              { name: "requirements.currentTechnologyStack", label: "Current Technology Stack" },
              { name: "requirements.estimatedUsers", label: "Estimated Users", type: "number" },
              { name: "requirements.expectedTimeline", label: "Expected Timeline" },
              { name: "requirements.approximateBudget", label: "Approximate Budget" },
              { name: "requirements.requiredIntegrations", label: "Required Integrations" },
              { name: "requirements.existingSystem", label: "Existing System" },
              { name: "requirements.supportRequirements", label: "Support Requirements" }
            ]
          : [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(fields as FieldConfig[]).map((field) => (
        <div key={field.name} className={field.textarea ? "space-y-2 sm:col-span-2" : "space-y-2"}>
          <Label htmlFor={field.name}>{field.label}</Label>
          {field.textarea ? (
            <Textarea id={field.name} placeholder={field.label} aria-invalid={Boolean(getError(errors, field.name))} {...register(field.name)} />
          ) : (
            <Input id={field.name} type={field.type ?? "text"} placeholder={field.label} aria-invalid={Boolean(getError(errors, field.name))} {...register(field.name)} />
          )}
          <FieldError message={getError(errors, field.name)?.message} />
        </div>
      ))}
    </div>
  );
}

function ReviewPanel({ errors }: { errors: FieldErrors<ClientRegistrationInput> }) {
  const hasErrors = Object.keys(errors).length > 0;
  return (
    <div className="rounded-lg border bg-muted/40 p-4 text-sm">
      <p className="font-medium">{hasErrors ? "Some required details still need attention." : "Your client onboarding draft is ready for validation."}</p>
      <p className="mt-2 text-muted-foreground">Use Previous to review each step before submitting.</p>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-2 text-sm font-medium text-destructive">{message}</p> : null;
}

function getError(errors: FieldErrors<ClientRegistrationInput>, path: Path<ClientRegistrationInput>) {
  return path.split(".").reduce<unknown>((current, key) => (current && typeof current === "object" ? (current as Record<string, unknown>)[key] : undefined), errors) as
    | { message?: string }
    | undefined;
}

"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerSchema, type RegisterInput } from "@/schemas/auth";

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      journey: "employee",
      acceptTerms: false
    }
  });

  function onSubmit(values: RegisterInput) {
    setSuccessMessage(`Mock registration created for ${values.email}. Continue to ${values.journey} onboarding.`);
  }

  return (
    <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" autoComplete="name" placeholder="Enter your full name" aria-invalid={Boolean(errors.fullName)} {...register("fullName")} />
        <FieldError message={errors.fullName?.message} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} {...register("email")} />
        <FieldError message={errors.email?.message} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="journey">I am registering as</Label>
        <select id="journey" className="h-11 w-full rounded-md border bg-white px-3 text-sm" aria-invalid={Boolean(errors.journey)} {...register("journey")}>
          <option value="employee">Employee applicant</option>
          <option value="client">Client contact</option>
        </select>
        <FieldError message={errors.journey?.message} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a password"
            aria-invalid={Boolean(errors.password)}
            className="pr-11"
            {...register("password")}
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <FieldError message={errors.password?.message} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input id="confirmPassword" type="password" autoComplete="new-password" placeholder="Confirm your password" aria-invalid={Boolean(errors.confirmPassword)} {...register("confirmPassword")} />
        <FieldError message={errors.confirmPassword?.message} />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input type="checkbox" className="mt-1 h-4 w-4" {...register("acceptTerms")} />
        <span>I confirm the information I submit will be accurate and may be reviewed for onboarding purposes.</span>
      </label>
      <FieldError message={errors.acceptTerms?.message} />

      {successMessage ? <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{successMessage}</div> : null}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <UserPlus className="h-4 w-4" /> Create account
      </Button>
      <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/login" className="text-sm font-medium text-primary">
          Already have an account?
        </Link>
        <Button asChild type="button" variant="outline">
          <Link href="/get-started">
            Choose journey <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm font-medium text-destructive">{message}</p> : null;
}

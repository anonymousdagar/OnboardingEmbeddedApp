"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginInput } from "@/schemas/auth";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: true
    }
  });

  async function onSubmit(values: LoginInput) {
    setSubmitError(null);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });

    const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; redirectTo?: string } | null;
    if (!response.ok || !body?.ok) {
      setSubmitError(body?.error ?? "Unable to sign in.");
      return;
    }

    router.push(body.redirectTo ?? "/applicant/dashboard");
    router.refresh();
  }

  return (
    <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="space-y-2">
        <RequiredLabel htmlFor="username">Username</RequiredLabel>
        <Input id="username" autoComplete="username" placeholder="e.g. john.smith" aria-invalid={Boolean(errors.username)} {...register("username")} />
        <FieldError message={errors.username?.message} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <RequiredLabel htmlFor="password">Password</RequiredLabel>
          <Link href="/login" className="text-sm font-medium text-primary">
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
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

      <label className="flex items-center gap-3 text-sm text-muted-foreground">
        <input type="checkbox" className="h-4 w-4" {...register("rememberMe")} />
        Keep me signed in on this device
      </label>

      {submitError ? <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-destructive">{submitError}</div> : null}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <LogIn className="h-4 w-4" /> Sign in
      </Button>
      <p className="border-t pt-5 text-sm leading-6 text-muted-foreground">Your role is read from the portal user record after login.</p>
    </form>
  );
}

function RequiredLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <Label htmlFor={htmlFor}>
      {children} <span className="text-destructive">*</span>
    </Label>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm font-medium text-destructive">{message}</p> : null;
}

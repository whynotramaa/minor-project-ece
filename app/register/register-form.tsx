"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import type { AuthFailure } from "@/lib/auth-errors";
import { signUpAndSyncAdminUser, signUpAndSyncCurrentUser } from "@/lib/auth-operations";
import { getRoleHomePath, type AppRole } from "@/lib/roles";
import { resolveSafeRedirectPath } from "@/lib/session-guard-paths";

type Role = Exclude<AppRole, "admin">;

const SPECIAL_ADMIN_EMAIL = "admin@mail.com";
const SPECIAL_ADMIN_PASSWORD = "rama###67";

type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  role: Role;
};

function getErrorStyle(error: AuthFailure): string {
  if (error.kind === "duplicate-email") {
    return "border-[#caa65b] bg-[#fff7e4] text-[#7b5a1f]";
  }

  if (error.kind === "network") {
    return "border-[#caa65b] bg-[#fff7e4] text-[#7b5a1f]";
  }

  return "border-[#d3b5a8] bg-[#fff2eb] text-[#8e3a2b]";
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const syncCurrentUser = useMutation(api.users.syncCurrentUser);
  const syncAdminCurrentUser = useMutation(api.users.syncAdminCurrentUser);
  const emailVerificationRequired = process.env.NEXT_PUBLIC_AUTH_EMAIL_VERIFICATION_REQUIRED === "true";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [error, setError] = useState<AuthFailure | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [retryPayload, setRetryPayload] = useState<RegisterPayload | null>(null);

  const isRetrying = useMemo(() => Boolean(retryPayload), [retryPayload]);

  const runRegistration = async (payload: RegisterPayload) => {
    setError(null);
    setSubmitting(true);

    const normalizedEmail = payload.email.trim().toLowerCase();

    if (normalizedEmail === SPECIAL_ADMIN_EMAIL && payload.password !== SPECIAL_ADMIN_PASSWORD) {
      setError({
        kind: "unknown",
        message: "Admin email requires the configured universal password.",
        retryable: false,
      });
      setRetryPayload(null);
      setSubmitting(false);
      return;
    }

    const result =
      normalizedEmail === SPECIAL_ADMIN_EMAIL
        ? await signUpAndSyncAdminUser(
          {
            name: payload.name,
            email: payload.email,
            password: payload.password,
          },
          {
            signUpEmail: authClient.signUp.email,
            signInEmail: authClient.signIn.email,
            syncAdminCurrentUser,
          },
        )
        : await signUpAndSyncCurrentUser(payload, {
          signUpEmail: authClient.signUp.email,
          syncCurrentUser,
        });

    if (!result.ok) {
      setError(result.failure);
      setRetryPayload(result.failure.retryable ? payload : null);
      setSubmitting(false);
      return;
    }

    setRetryPayload(null);
    const fallbackPath = result.role ? getRoleHomePath(result.role) : getRoleHomePath(role);
    const nextPath = resolveSafeRedirectPath(searchParams.get("next"), fallbackPath);
    router.push(nextPath);
    router.refresh();
    setSubmitting(false);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    await runRegistration({
      name,
      email,
      password,
      role,
    });
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Get started in under two minutes and unlock curated package booking."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#2f2617] underline-offset-2 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {!emailVerificationRequired ? (
          <p className="rounded-xl border border-[#d8c9ae] bg-[#f7efdf] px-3 py-2 text-sm text-[#5e4e36]">
            Email verification is currently deferred behind a feature flag. Accounts are activated immediately for now.
          </p>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-[#3f3224]">Full name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] placeholder:text-[#907957]"
            placeholder="Ananya Mehra"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-[#3f3224]">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] placeholder:text-[#907957]"
            placeholder="you@example.com"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-[#3f3224]">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] placeholder:text-[#907957]"
            placeholder="At least 8 characters"
          />
        </label>

        <fieldset className="rounded-xl border border-[#d4c6ad] bg-[#fff9f0] p-3">
          <legend className="px-1 text-xs font-medium uppercase tracking-[0.1em] text-[#7a6648]">
            Starting role
          </legend>
          <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`focus-ring rounded-lg border px-3 py-2 text-left transition ${role === "student"
                ? "border-[#2f2617] bg-[#efe5d2] text-[#2f2617]"
                : "border-[#d4c6ad] bg-[#fffbf3] text-[#6b583d] hover:border-[#baa98d]"
                }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole("warden")}
              className={`focus-ring rounded-lg border px-3 py-2 text-left transition ${role === "warden"
                ? "border-[#2f2617] bg-[#efe5d2] text-[#2f2617]"
                : "border-[#d4c6ad] bg-[#fffbf3] text-[#6b583d] hover:border-[#baa98d]"
                }`}
            >
              Trip warden
            </button>
            <button
              type="button"
              onClick={() => setRole("staffs")}
              className={`focus-ring rounded-lg border px-3 py-2 text-left transition ${role === "staffs"
                ? "border-[#2f2617] bg-[#efe5d2] text-[#2f2617]"
                : "border-[#d4c6ad] bg-[#fffbf3] text-[#6b583d] hover:border-[#baa98d]"
                }`}
            >
              Staffs
            </button>
          </div>
        </fieldset>

        {error ? (
          <p className={`rounded-xl border px-3 py-2 text-sm ${getErrorStyle(error)}`}>
            {error.message}
          </p>
        ) : null}

        {error?.retryable && retryPayload ? (
          <button
            type="button"
            disabled={submitting}
            onClick={() => void runRegistration(retryPayload)}
            className="focus-ring h-10 w-full rounded-xl border border-[#2f2617] bg-[#f7efdf] px-4 text-sm font-medium text-[#2f2617] transition hover:bg-[#f0e3cf] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {submitting ? "Retrying..." : "Retry registration"}
          </button>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="button-white-text focus-ring h-11 w-full rounded-xl bg-[#201911] px-4 text-sm font-semibold transition hover:bg-[#120f0b] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting ? (isRetrying ? "Retrying registration..." : "Creating account...") : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}

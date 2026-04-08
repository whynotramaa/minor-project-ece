"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import type { AuthFailure } from "@/lib/auth-errors";
import { signInAndSyncCurrentUser, signUpAndSyncAdminUser } from "@/lib/auth-operations";
import { getRoleHomePath } from "@/lib/roles";
import { resolveSafeRedirectPath } from "@/lib/session-guard-paths";

type LoginPayload = {
  email: string;
  password: string;
};

const SPECIAL_ADMIN_EMAIL = "admin@mail.com";
const SPECIAL_ADMIN_PASSWORD = "rama###67";

function getErrorStyle(error: AuthFailure): string {
  if (error.kind === "invalid-credentials") {
    return "border-[#d3b5a8] bg-[#fff2eb] text-[#8e3a2b]";
  }

  if (error.kind === "network") {
    return "border-[#caa65b] bg-[#fff7e4] text-[#7b5a1f]";
  }

  if (error.kind === "session-expired") {
    return "border-[#d8c9ae] bg-[#f7efdf] text-[#5e4e36]";
  }

  return "border-[#d3b5a8] bg-[#fff2eb] text-[#8e3a2b]";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const syncCurrentUser = useMutation(api.users.syncCurrentUser);
  const syncAdminCurrentUser = useMutation(api.users.syncAdminCurrentUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<AuthFailure | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [retryPayload, setRetryPayload] = useState<LoginPayload | null>(null);

  const isRetrying = useMemo(() => Boolean(retryPayload), [retryPayload]);

  const runSignIn = async (payload: LoginPayload) => {
    setError(null);
    setSubmitting(true);

    const normalizedEmail = payload.email.trim().toLowerCase();
    const shouldUseAdminBootstrap =
      normalizedEmail === SPECIAL_ADMIN_EMAIL && payload.password === SPECIAL_ADMIN_PASSWORD;

    const result = shouldUseAdminBootstrap
      ? await signUpAndSyncAdminUser(
        {
          name: "Orbya Admin",
          email: payload.email,
          password: payload.password,
        },
        {
          signUpEmail: authClient.signUp.email,
          signInEmail: authClient.signIn.email,
          syncAdminCurrentUser,
        },
      )
      : await signInAndSyncCurrentUser(payload, {
        signInEmail: authClient.signIn.email,
        syncCurrentUser,
      });

    if (!result.ok) {
      setError(result.failure);
      setRetryPayload(result.failure.retryable ? payload : null);
      setSubmitting(false);
      return;
    }

    setRetryPayload(null);
    const fallbackPath = result.role ? getRoleHomePath(result.role) : "/dashboard";
    const nextPath = resolveSafeRedirectPath(searchParams.get("next"), fallbackPath);
    router.push(nextPath);
    router.refresh();
    setSubmitting(false);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await runSignIn({ email, password });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue planning and booking complete travel packages."
      footer={
        <>
          New to Orbya?{" "}
          <Link href="/register" className="font-medium text-[#2f2617] underline-offset-2 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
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
            placeholder="Your secure password"
          />
        </label>

        {error ? (
          <p className={`rounded-xl border px-3 py-2 text-sm ${getErrorStyle(error)}`}>
            {error.message}
          </p>
        ) : null}

        {error?.retryable && retryPayload ? (
          <button
            type="button"
            disabled={submitting}
            onClick={() => void runSignIn(retryPayload)}
            className="focus-ring h-10 w-full rounded-xl border border-[#2f2617] bg-[#f7efdf] px-4 text-sm font-medium text-[#2f2617] transition hover:bg-[#f0e3cf] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {submitting ? "Retrying..." : "Retry sign in"}
          </button>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="button-white-text focus-ring h-11 w-full rounded-xl bg-[#201911] px-4 text-sm font-semibold transition hover:bg-[#120f0b] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting ? (isRetrying ? "Retrying sign in..." : "Signing in...") : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}

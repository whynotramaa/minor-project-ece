"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { signOutUser } from "@/lib/auth-operations";

export function LogoutButton() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSignOut = async () => {
    setError(null);
    setIsSigningOut(true);

    const result = await signOutUser({
      signOut: authClient.signOut,
    });

    if (!result.ok) {
      setError(result.failure.message);
      setIsSigningOut(false);
      return;
    }

    router.push("/login");
    router.refresh();
    setIsSigningOut(false);
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        disabled={isSigningOut}
        onClick={() => void onSignOut()}
        className="focus-ring button-white-text rounded-lg bg-[#2a2014] px-4 py-2 text-xs font-medium shadow-[inset_0_-1px_0_rgba(0,0,0,0.2),0_2px_8px_rgba(42,32,20,0.14)] transition hover:bg-[#241b11] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {isSigningOut ? "Signing out..." : "Sign out"}
      </button>
      {error ? <p className="text-xs text-[#8e3a2b]">{error}</p> : null}
    </div>
  );
}

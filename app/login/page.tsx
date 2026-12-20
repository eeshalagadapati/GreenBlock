import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@frontend/components/login-form";

export const metadata: Metadata = {
  title: "Sign in | Greenblock",
  description: "Sign in to your Greenblock account.",
};

function LoginFormFallback() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[var(--gb-page)] px-4 py-8">
      <div className="h-[420px] w-full max-w-[440px] rounded-[32px] bg-[var(--gb-shell)]/90 p-3 shadow-[0_32px_80px_-28px_rgba(13,15,16,0.38)]" />
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormFallback />}>
      <LoginForm />
    </Suspense>
  );
}

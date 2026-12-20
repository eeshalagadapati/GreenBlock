"use client";

import { useActionState, useState } from "react";
import { loginAction, type LoginActionState } from "@/app/login/actions";
import { LeafMarkIcon } from "@frontend/components/icons";

const INITIAL_STATE: LoginActionState = { error: null };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const visibleError = clientError ?? state.error;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      event.preventDefault();
      setClientError("Please enter your email address.");
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      event.preventDefault();
      setClientError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      event.preventDefault();
      setClientError("Please enter your password.");
      return;
    }

    if (password.length < 6) {
      event.preventDefault();
      setClientError("Password must be at least 6 characters long.");
      return;
    }

    setClientError(null);
  };

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[var(--gb-page)] px-4 py-8 sm:px-6">
      <div className="w-full max-w-[440px] rounded-[32px] bg-[var(--gb-shell)] p-2.5 shadow-[0_32px_80px_-28px_rgba(13,15,16,0.38)] sm:p-3">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-3 pb-3 pt-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--gb-lime)] text-[var(--gb-shell)]">
            <LeafMarkIcon className="h-5 w-5" />
          </div>
          <span className="text-[1.15rem] font-bold tracking-[-0.025em] text-white">
            Greenblock
          </span>
        </div>

        {/* Form Card */}
        <div className="rounded-[24px] bg-[var(--gb-surface)] px-6 py-7 sm:px-8 sm:py-8">
          <h1 className="text-[1.65rem] font-bold tracking-[-0.03em] text-[var(--gb-ink)] sm:text-[1.85rem]">
            Sign in
          </h1>
          <p className="mt-1.5 text-[0.9rem] text-[var(--gb-muted)]">
            Sign in to access your Greenblock account across devices.
          </p>

          <form
            action={formAction}
            onSubmit={handleSubmit}
            noValidate
            className="mt-6 space-y-4"
          >
            {/* Error Alert */}
            {visibleError && (
              <div
                id="login-error"
                role="alert"
                aria-live="assertive"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[0.84rem] font-medium text-rose-800"
              >
                {visibleError}
              </div>
            )}

            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-[0.84rem] font-semibold text-[var(--gb-ink)]"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                disabled={isPending}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (clientError) setClientError(null);
                }}
                aria-invalid={visibleError ? true : undefined}
                aria-describedby={visibleError ? "login-error" : undefined}
                placeholder="you@example.com"
                className="mt-1.5 block w-full rounded-2xl border border-[var(--gb-border)] bg-white px-4 py-3 text-[0.9375rem] text-[var(--gb-ink)] placeholder:text-[#8c948e] transition-colors focus-visible:border-[#4d7c0f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-lime)] disabled:cursor-not-allowed disabled:opacity-65"
              />
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="block text-[0.84rem] font-semibold text-[var(--gb-ink)]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  minLength={6}
                  disabled={isPending}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (clientError) setClientError(null);
                  }}
                  aria-invalid={visibleError ? true : undefined}
                  aria-describedby={visibleError ? "login-error" : undefined}
                  placeholder="Enter your password"
                  className="block w-full rounded-2xl border border-[var(--gb-border)] bg-white py-3 pl-4 pr-16 text-[0.9375rem] text-[var(--gb-ink)] placeholder:text-[#8c948e] transition-colors focus-visible:border-[#4d7c0f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-lime)] disabled:cursor-not-allowed disabled:opacity-65"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={isPending}
                  className="absolute inset-y-0 right-2 my-auto h-8 rounded-xl px-2.5 text-[0.78rem] font-semibold text-[var(--gb-muted)] transition-colors hover:bg-black/[0.04] hover:text-[var(--gb-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-light)] disabled:opacity-50"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isPending}
              className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--gb-shell)] px-6 py-3 text-[0.95rem] font-semibold text-white shadow-sm transition-colors hover:bg-[#1f2422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--gb-surface)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isPending && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-[var(--gb-lime)]"
                />
              )}
              <span>{isPending ? "Signing in..." : "Sign in"}</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

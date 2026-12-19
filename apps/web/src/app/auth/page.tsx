"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { LeafMarkIcon } from "@/components/icons/brand-icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { ErrorState, LoadingPanel } from "@/components/ui/state-feedback";
import { authClient } from "@/lib/auth-client";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/reports";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [neighborhood, setNeighborhood] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "signin") {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          throw new Error(res.error.message ?? "Invalid email or password.");
        }
      } else {
        const res = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
          ...(neighborhood.trim() ? { neighborhood: neighborhood.trim() } : {}),
        } as Parameters<typeof authClient.signUp.email>[0]);
        if (res.error) {
          throw new Error(res.error.message ?? "Unable to create account.");
        }
      }

      router.push(nextPath.startsWith("/") ? nextPath : "/reports");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-[var(--gb-border)] bg-white shadow-[var(--gb-shadow-md)]">
      <CardHeader className="items-center space-y-3 pb-2 text-center">
        <div className="inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--gb-lime)] text-[var(--gb-shell)]">
            <LeafMarkIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-[-0.025em] text-[var(--gb-ink)]">
            GreenBlock
          </span>
        </div>

        <CardTitle className="text-2xl font-bold tracking-[-0.025em] text-[var(--gb-ink)]">
          {mode === "signin" ? "Login" : "Create Account"}
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-2">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? <ErrorState title="Authentication error" message={error} /> : null}

          {mode === "signup" ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="auth-name">Full Name</Label>
                <Input
                  id="auth-name"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maya Patel"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="auth-neighborhood">Neighborhood (optional)</Label>
                <Input
                  id="auth-neighborhood"
                  maxLength={120}
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Maple Ave"
                />
              </div>
            </>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="resident@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="auth-password">Password</Label>
            <div className="relative">
              <Input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                maxLength={128}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="pr-10"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--gb-ink-muted)] hover:text-[var(--gb-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" isLoading={submitting} className="w-full" size="lg">
            {mode === "signin" ? "Login" : "Create Account"}
          </Button>

          <div className="pt-1 text-center text-xs text-[var(--gb-ink-muted)]">
            {mode === "signin" ? (
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                className="font-semibold text-[var(--gb-primary)] hover:underline"
              >
                Create a resident account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                }}
                className="font-semibold text-[var(--gb-primary)] hover:underline"
              >
                Already have an account? Login
              </button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function AuthPage() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[var(--gb-surface)] px-4 py-8">
      <Suspense fallback={<LoadingPanel label="Loading login" />}>
        <AuthFormInner />
      </Suspense>
    </main>
  );
}

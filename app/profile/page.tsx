import Link from "next/link";

/** TODO: Replace placeholder with authenticated Profile view backed by Supabase. */
export default function ProfilePage() {
  return (
    <main className="min-h-dvh bg-[var(--gb-surface)] px-4 py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-[640px] space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[0.82rem] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <span aria-hidden="true">←</span> Back to Home feed
        </Link>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-[1.4rem] font-bold tracking-tight text-slate-900 dark:text-white">
            Profile
          </h1>
          <p className="mt-2 text-[0.88rem] text-slate-600 dark:text-slate-300">
            Placeholder profile route. The full profile dashboard is available
            inside the main Greenblock shell.
          </p>
        </div>
      </div>
    </main>
  );
}

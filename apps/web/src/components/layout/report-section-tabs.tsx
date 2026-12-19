"use client";

import Link from "next/link";
import { FilePlus2, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReportSectionTabs({ activeTab }: { activeTab: "submit" | "my-reports" }) {
  return (
    <div
      role="navigation"
      aria-label="Report section tabs"
      className="mb-6 inline-flex w-full rounded-[var(--gb-radius-lg)] border border-[var(--gb-border)] bg-white p-1.5 shadow-[var(--gb-shadow-xs)] sm:w-auto"
    >
      <Link
        href="/report"
        aria-current={activeTab === "submit" ? "page" : undefined}
        className={cn(
          "inline-flex flex-1 items-center justify-center gap-2 rounded-[var(--gb-radius-md)] px-4 py-2 text-sm transition-colors sm:flex-initial",
          activeTab === "submit"
            ? "bg-[var(--gb-primary)] font-semibold text-white shadow-xs"
            : "font-medium text-[var(--gb-ink-secondary)] hover:bg-[var(--gb-surface-subtle)] hover:text-[var(--gb-ink)]",
        )}
      >
        <FilePlus2 className="h-4 w-4" aria-hidden="true" />
        Submit a Report
      </Link>
      <Link
        href="/reports"
        aria-current={activeTab === "my-reports" ? "page" : undefined}
        className={cn(
          "inline-flex flex-1 items-center justify-center gap-2 rounded-[var(--gb-radius-md)] px-4 py-2 text-sm transition-colors sm:flex-initial",
          activeTab === "my-reports"
            ? "bg-[var(--gb-primary)] font-semibold text-white shadow-xs"
            : "font-medium text-[var(--gb-ink-secondary)] hover:bg-[var(--gb-surface-subtle)] hover:text-[var(--gb-ink)]",
        )}
      >
        <FileText className="h-4 w-4" aria-hidden="true" />
        My Reports
      </Link>
    </div>
  );
}

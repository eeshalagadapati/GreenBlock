import { ISSUE_STATUS_ORDER } from "@greenblock/shared";
import { ClipboardCheck, Compass, FileText, MapPin, ShieldCheck } from "lucide-react";
import { AppShell, type ShellNavItem } from "@/components/layout/app-shell";
import { FadeIn } from "@/components/motion/motion-primitives";
import { Badge, IssueStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { EmptyState, SuccessBanner } from "@/components/ui/state-feedback";

const FOUNDATION_NAV: readonly ShellNavItem[] = [
  {
    id: "foundation",
    label: "Foundation",
    href: "/",
    icon: <Compass className="h-[18px] w-[18px]" />,
    active: true,
  },
  {
    id: "reporting",
    label: "Issue Reporting",
    href: "#lifecycle",
    icon: <MapPin className="h-[18px] w-[18px]" />,
  },
  {
    id: "reviewer",
    label: "Reviewer Console",
    href: "#architecture",
    icon: <ClipboardCheck className="h-[18px] w-[18px]" />,
  },
  {
    id: "docs",
    label: "Architecture",
    href: "#architecture",
    icon: <FileText className="h-[18px] w-[18px]" />,
  },
];

export default function HomePage() {
  return (
    <AppShell
      title="Stage 0 Foundation"
      subtitle="Design system tokens, complaint lifecycle primitives, and modular architecture readiness."
      navItems={FOUNDATION_NAV}
      headerActions={<Badge tone="success">Stage 0 Verified</Badge>}
      sidebarFooter={
        <div className="rounded-[var(--gb-radius-xl)] bg-[var(--gb-lime)] p-4.5 text-[var(--gb-shell)]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/10">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm font-bold tracking-tight">MVP 1 Next</h2>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#323c15]">
            Environmental Issue Reporting builds directly atop these shared contracts and UI
            primitives.
          </p>
        </div>
      }
    >
      <FadeIn className="space-y-6">
        <SuccessBanner
          title="GreenBlock Architecture & Design System Ready"
          referenceCode="STAGE-0"
          description="Next.js 16 + NestJS 12 modular monolith, PostgreSQL + Prisma 7 schema, Better Auth, MapLibre GL, and S3-compatible media abstractions are configured."
        />

        <div id="lifecycle" className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Complaint Lifecycle States</CardTitle>
              <CardDescription>
                Six immutable workflow stages enforced by shared domain guards and reviewer-only
                transitions.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2.5">
              {ISSUE_STATUS_ORDER.map((status) => (
                <IssueStatusBadge key={status} status={status} />
              ))}
            </CardContent>
          </Card>

          <Card id="architecture">
            <CardHeader>
              <CardTitle>Interactive Controls & Form Primitives</CardTitle>
              <CardDescription>
                Accessible Radix-backed, token-driven buttons and form inputs with WCAG AA contrast.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="primary">Primary Action</Button>
                <Button variant="accent">Highlight CTA</Button>
                <Button variant="secondary">Carbon</Button>
                <Button variant="outline">Outline</Button>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="foundation-sample-input">Sample Complaint Location</Label>
                <Input
                  id="foundation-sample-input"
                  placeholder="Maple Ave & 4th St, District 2"
                  readOnly
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <EmptyState
          title="MVP 1 Screens Scheduled for Stage 1"
          description="Resident issue submission, MapLibre interactive pin correction, and reviewer triage queues will be implemented in Stage 1 on top of this verified foundation."
        />
      </FadeIn>
    </AppShell>
  );
}

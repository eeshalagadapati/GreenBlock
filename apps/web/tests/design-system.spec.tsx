import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { IssueStatus } from "@greenblock/shared";
import { IssueStatusBadge } from "../src/components/ui/badge";
import { Button } from "../src/components/ui/button";
import { EmptyState, ErrorState, SuccessBanner } from "../src/components/ui/state-feedback";

describe("GreenBlock Design System primitives", () => {
  it("renders all 6 complaint lifecycle status badges with readable labels", () => {
    render(
      <div>
        <IssueStatusBadge status={IssueStatus.REPORTED} />
        <IssueStatusBadge status={IssueStatus.ACKNOWLEDGED} />
        <IssueStatusBadge status={IssueStatus.IN_PROGRESS} />
        <IssueStatusBadge status={IssueStatus.RESOLUTION_SUBMITTED} />
        <IssueStatusBadge status={IssueStatus.RESOLVED} />
        <IssueStatusBadge status={IssueStatus.CLOSED} />
      </div>,
    );

    expect(screen.getByText("Reported")).toBeTruthy();
    expect(screen.getByText("Acknowledged")).toBeTruthy();
    expect(screen.getByText("In Progress")).toBeTruthy();
    expect(screen.getByText("Resolution Submitted")).toBeTruthy();
    expect(screen.getByText("Resolved")).toBeTruthy();
    expect(screen.getByText("Closed")).toBeTruthy();
  });

  it("renders loading button state with aria-busy and disabled attribute", () => {
    render(<Button isLoading>Submitting</Button>);
    const button = screen.getByRole("button", { name: "Submitting" });
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it("renders empty, error, and success feedback primitives", () => {
    render(
      <div>
        <EmptyState title="No reports yet" description="Submit your first environmental report." />
        <ErrorState message="Network timeout occurred." />
        <SuccessBanner
          title="Complaint submitted"
          description="Your report is logged."
          referenceCode="GB-2026-000001"
        />
      </div>,
    );

    expect(screen.getByText("No reports yet")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Network timeout occurred.");
    expect(screen.getByText("GB-2026-000001")).toBeTruthy();
  });
});

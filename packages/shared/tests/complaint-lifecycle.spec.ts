import { describe, expect, it } from "vitest";
import {
  ALLOWED_STATUS_TRANSITIONS,
  canTransitionIssueStatus,
  hasPermission,
  IssueStatus,
  Permission,
  UserRole,
} from "../src";

describe("complaint lifecycle state machine", () => {
  it("prevents residents from changing status or marking complaints resolved", () => {
    const attempt = canTransitionIssueStatus(
      IssueStatus.RESOLUTION_SUBMITTED,
      IssueStatus.RESOLVED,
      UserRole.RESIDENT,
      true,
    );
    expect(attempt.allowed).toBe(false);
    expect(attempt.reason).toContain("Residents cannot");
  });

  it("requires resolution evidence before moving to RESOLUTION_SUBMITTED or RESOLVED", () => {
    const withoutEvidence = canTransitionIssueStatus(
      IssueStatus.IN_PROGRESS,
      IssueStatus.RESOLUTION_SUBMITTED,
      UserRole.REVIEWER,
      false,
    );
    expect(withoutEvidence.allowed).toBe(false);

    const withEvidence = canTransitionIssueStatus(
      IssueStatus.IN_PROGRESS,
      IssueStatus.RESOLUTION_SUBMITTED,
      UserRole.REVIEWER,
      true,
    );
    expect(withEvidence.allowed).toBe(true);
  });

  it("blocks skipping lifecycle steps", () => {
    const skipAttempt = canTransitionIssueStatus(
      IssueStatus.REPORTED,
      IssueStatus.RESOLVED,
      UserRole.REVIEWER,
      true,
    );
    expect(skipAttempt.allowed).toBe(false);
  });

  it("follows the exact 6-state forward sequence", () => {
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.REPORTED]).toEqual([IssueStatus.ACKNOWLEDGED]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.ACKNOWLEDGED]).toEqual([IssueStatus.IN_PROGRESS]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.IN_PROGRESS]).toEqual([
      IssueStatus.RESOLUTION_SUBMITTED,
    ]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.RESOLUTION_SUBMITTED]).toEqual([
      IssueStatus.RESOLVED,
      IssueStatus.IN_PROGRESS,
    ]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.RESOLVED]).toEqual([IssueStatus.CLOSED]);
    expect(ALLOWED_STATUS_TRANSITIONS[IssueStatus.CLOSED]).toEqual([]);
  });
});

describe("role-based permission matrix", () => {
  it("restricts resident permissions to own issues", () => {
    expect(hasPermission(UserRole.RESIDENT, Permission.ISSUE_CREATE)).toBe(true);
    expect(hasPermission(UserRole.RESIDENT, Permission.ISSUE_READ_OWN)).toBe(true);
    expect(hasPermission(UserRole.RESIDENT, Permission.ISSUE_UPDATE_STATUS)).toBe(false);
    expect(hasPermission(UserRole.RESIDENT, Permission.ISSUE_READ_ALL)).toBe(false);
  });

  it("grants reviewers triage and resolution permissions without role management", () => {
    expect(hasPermission(UserRole.REVIEWER, Permission.ISSUE_READ_ALL)).toBe(true);
    expect(hasPermission(UserRole.REVIEWER, Permission.ISSUE_UPDATE_STATUS)).toBe(true);
    expect(hasPermission(UserRole.REVIEWER, Permission.USER_MANAGE_ROLES)).toBe(false);
  });
});

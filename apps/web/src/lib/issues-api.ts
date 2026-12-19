import type {
  AddReviewerNoteInput,
  CreateIssueInput,
  IssueCategoryDto,
  IssueDetailDto,
  IssueListQueryInput,
  PaginatedIssuesResult,
  ReverseGeocodeResponse,
  UpdateIssueStatusInput,
} from "@greenblock/shared";
import { apiRequest } from "./api-client";

function buildQueryString(params: Partial<IssueListQueryInput>): string {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.pageSize) sp.set("pageSize", String(params.pageSize));
  if (params.status) sp.set("status", params.status);
  if (params.categoryId) sp.set("categoryId", params.categoryId);
  if (params.search && params.search.trim().length > 0) sp.set("search", params.search.trim());
  if (params.dateFrom) sp.set("dateFrom", params.dateFrom);
  if (params.dateTo) sp.set("dateTo", params.dateTo);
  if (params.sortBy) sp.set("sortBy", params.sortBy);
  if (params.sortOrder) sp.set("sortOrder", params.sortOrder);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export function fetchIssueCategories(): Promise<IssueCategoryDto[]> {
  return apiRequest<IssueCategoryDto[]>("/issues/categories");
}

export function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number,
): Promise<ReverseGeocodeResponse> {
  return apiRequest<ReverseGeocodeResponse>(
    `/locations/reverse-geocode?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`,
  );
}

export function createEnvironmentalIssue(
  input: CreateIssueInput,
  idempotencyKey: string,
): Promise<IssueDetailDto> {
  return apiRequest<IssueDetailDto>("/issues", {
    method: "POST",
    body: input,
    idempotencyKey,
  });
}

export function fetchMyIssues(
  query: Partial<IssueListQueryInput> = {},
): Promise<PaginatedIssuesResult> {
  return apiRequest<PaginatedIssuesResult>(`/issues/mine${buildQueryString(query)}`);
}

export function fetchIssueDetail(issueId: string): Promise<IssueDetailDto> {
  return apiRequest<IssueDetailDto>(`/issues/${encodeURIComponent(issueId)}`);
}

export function fetchReviewerIssues(
  query: Partial<IssueListQueryInput> = {},
): Promise<PaginatedIssuesResult> {
  return apiRequest<PaginatedIssuesResult>(`/reviewer/issues${buildQueryString(query)}`);
}

export function fetchReviewerIssueDetail(issueId: string): Promise<IssueDetailDto> {
  return apiRequest<IssueDetailDto>(`/reviewer/issues/${encodeURIComponent(issueId)}`);
}

export function updateIssueStatusByReviewer(
  issueId: string,
  input: UpdateIssueStatusInput,
): Promise<IssueDetailDto> {
  return apiRequest<IssueDetailDto>(`/reviewer/issues/${encodeURIComponent(issueId)}/status`, {
    method: "PATCH",
    body: input,
  });
}

export function addReviewerNote(
  issueId: string,
  input: AddReviewerNoteInput,
): Promise<IssueDetailDto> {
  return apiRequest<IssueDetailDto>(`/reviewer/issues/${encodeURIComponent(issueId)}/notes`, {
    method: "POST",
    body: input,
  });
}

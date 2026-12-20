export type IssueSeverity = "Low" | "Medium" | "High";

export type IssueCategoryId =
  | "overflowing-dustbin"
  | "illegal-dumping"
  | "roadside-littering"
  | "waste-segregation"
  | "missed-collection"
  | "open-burning"
  | "blocked-drainage"
  | "other";

export interface IssueCategory {
  id: IssueCategoryId;
  title: string;
  description: string;
  icon: string;
}

export interface ReportLocation {
  village: string;
  town: string;
  pincode: string;
  mandal: string;
  district: string;
  state: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
}

export interface ReportImage {
  id: string;
  file: File;
  previewUrl: string;
  source: "camera" | "gallery";
}

export interface SubmittedReport {
  id: string;
  issueCategory: string;
  createdAt: string;
  status: string;
}

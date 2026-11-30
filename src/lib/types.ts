export type UserRole =
  | "super_admin"
  | "jobs_manager"
  | "hiring_person"
  | "job_seeker"
  | "blogger";

export type JobStatus =
  | "pending_review"
  | "active"
  | "expired"
  | "flagged"
  | "duplicate";

export type LocationType = "remote" | "hybrid" | "onsite";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string | null;
  headline: string | null;
  location: string | null;
  company_id: string | null;
  auto_apply_enabled: boolean;
  resume_url: string | null;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  website: string | null;
  logo_url: string | null;
  industry: string | null;
  verification_status: "unverified" | "pending" | "verified";
}

export interface JobCategory {
  id: string;
  name: string;
  parent_id: string | null;
}

export interface Skill {
  id: string;
  name: string;
  category_id: string | null;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  company_name: string;
  company_id: string | null;
  source_id: string | null;
  external_url: string;
  apply_method: "platform_form" | "email" | "external_link";
  location_type: LocationType;
  region_restriction: string | null;
  salary_range: string | null;
  category_id: string | null;
  status: JobStatus;
  posted_at: string;
  expires_at: string | null;
  created_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  job_seeker_id: string;
  method: "auto" | "manual";
  status: "submitted" | "viewed" | "shortlisted" | "rejected" | "bounced" | "failed";
  cover_letter: string | null;
  submitted_at: string;
}

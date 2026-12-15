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
  is_suspended: boolean;
  suspended_at: string | null;
  suspended_reason: string | null;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  website: string | null;
  logo_url: string | null;
  industry: string | null;
  team_size: string | null;
  linkedin_url: string | null;
  career_page_url: string | null;
  country: string | null;
  verification_status: "unverified" | "pending" | "verified";
  is_flagged: boolean;
  flag_reason: string | null;
}

export interface Source {
  id: string;
  name: string;
  type: "rss" | "api" | "scrape";
  base_url: string;
  is_active: boolean;
  last_run_at: string | null;
  status: "healthy" | "degraded" | "down";
  last_error: string | null;
  last_run_stats: { fetched: number; inserted: number; updated: number; skipped: number } | null;
  created_at: string;
}

export interface AdRevenueEntry {
  id: string;
  amount_cents: number;
  source: string;
  period_start: string;
  period_end: string;
  note: string | null;
  created_by: string | null;
  created_at: string;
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
  apply_url: string | null;
  apply_method: "platform_form" | "email" | "external_link";
  location_type: LocationType;
  region_restriction: string | null;
  salary_range: string | null;
  category_id: string | null;
  status: JobStatus;
  duplicate_of_job_id: string | null;
  is_featured: boolean;
  featured_until: string | null;
  posted_at: string;
  expires_at: string | null;
  created_at: string;
  view_count: number;
  applicant_count: number | null;
  summary: string | null;
  employment_type: "full_time" | "part_time" | "contract" | "internship" | null;
  seniority_level: "junior" | "mid" | "senior" | "lead" | "staff" | "principal" | null;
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

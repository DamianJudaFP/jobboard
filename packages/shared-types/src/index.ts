// Enums
export enum UserRole {
  EMPLOYER = "EMPLOYER",
  CANDIDATE = "CANDIDATE",
}

export enum JobStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  CLOSED = "CLOSED",
  ARCHIVED = "ARCHIVED",
}

export enum JobType {
  FULL_TIME = "FULL_TIME",
  PART_TIME = "PART_TIME",
  CONTRACT = "CONTRACT",
  FREELANCE = "FREELANCE",
  INTERNSHIP = "INTERNSHIP",
}

export enum ExperienceLevel {
  ENTRY = "ENTRY",
  MID = "MID",
  SENIOR = "SENIOR",
  LEAD = "LEAD",
  EXECUTIVE = "EXECUTIVE",
}

export enum WorkMode {
  ONSITE = "ONSITE",
  REMOTE = "REMOTE",
  HYBRID = "HYBRID",
}

export enum ApplicationStatus {
  PENDING = "PENDING",
  REVIEWING = "REVIEWING",
  SHORTLISTED = "SHORTLISTED",
  INTERVIEW = "INTERVIEW",
  OFFERED = "OFFERED",
  REJECTED = "REJECTED",
  WITHDRAWN = "WITHDRAWN",
}

// User types
export interface IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  company?: string | null;
  bio?: string | null;
  resumeUrl?: string | null;
  location?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Job types
export interface IJob {
  id: string;
  title: string;
  slug: string;
  description: string;
  requirements?: string | null;
  status: JobStatus;
  type: JobType;
  experienceLevel: ExperienceLevel;
  workMode: WorkMode;
  location?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  skills: string[];
  benefits: string[];
  applicationDeadline?: string | null;
  createdAt: string;
  updatedAt: string;
  employerId: string;
  employer?: IUser;
  _count?: { applications: number };
}

export interface ICreateJob {
  title: string;
  description: string;
  requirements?: string;
  status?: JobStatus;
  type?: JobType;
  experienceLevel?: ExperienceLevel;
  workMode?: WorkMode;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  skills?: string[];
  benefits?: string[];
  applicationDeadline?: string;
}

export interface IUpdateJob extends Partial<ICreateJob> {}

export interface IJobFilters {
  search?: string;
  type?: JobType;
  experienceLevel?: ExperienceLevel;
  workMode?: WorkMode;
  page?: number;
  limit?: number;
}

// Application types
export interface IApplication {
  id: string;
  coverLetter?: string | null;
  resumeUrl?: string | null;
  status: ApplicationStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  jobId: string;
  candidateId: string;
  job?: IJob;
  candidate?: IUser;
}

export interface ICreateApplication {
  jobId: string;
  coverLetter?: string;
  resumeUrl?: string;
}

export interface IUpdateApplicationStatus {
  status: ApplicationStatus;
  notes?: string;
}

// Auth types
export interface IRegister {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  company?: string;
}

export interface ILogin {
  email: string;
  password: string;
}

export interface IAuthResponse {
  accessToken: string;
  user: IUser;
}

// API response types
export interface IPaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

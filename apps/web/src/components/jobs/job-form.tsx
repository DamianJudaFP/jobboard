"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCompanies } from "@/hooks/use-companies";
import type { ICreateJob, IJob } from "@jobboard/shared-types";

interface JobFormProps {
  initialData?: IJob;
  onSubmit: (data: ICreateJob) => Promise<void>;
  submitLabel?: string;
}

export function JobForm({ initialData, onSubmit, submitLabel = "Create Job" }: JobFormProps) {
  const { companies, loading: companiesLoading } = useCompanies();
  const defaultCompany = companies.find((c) => c.isDefault);

  const [form, setForm] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    requirements: initialData?.requirements || "",
    companyId: initialData?.companyId || "",
    status: initialData?.status || "DRAFT",
    type: initialData?.type || "FULL_TIME",
    experienceLevel: initialData?.experienceLevel || "MID",
    workMode: initialData?.workMode || "ONSITE",
    location: initialData?.location || "",
    salaryMin: initialData?.salaryMin?.toString() || "",
    salaryMax: initialData?.salaryMax?.toString() || "",
    skills: initialData?.skills?.join(", ") || "",
    benefits: initialData?.benefits?.join(", ") || "",
    applicationDeadline: initialData?.applicationDeadline
      ? new Date(initialData.applicationDeadline).toISOString().split("T")[0]
      : "",
  });
  const [companyInitialized, setCompanyInitialized] = useState(!!initialData);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-select the default company once loaded (only for new jobs)
  if (!companyInitialized && !companiesLoading && defaultCompany && !form.companyId) {
    setForm((prev) => ({ ...prev, companyId: defaultCompany.id }));
    setCompanyInitialized(true);
  }

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: form.title,
        description: form.description,
        requirements: form.requirements || undefined,
        companyId: form.companyId || undefined,
        status: form.status as ICreateJob["status"],
        type: form.type as ICreateJob["type"],
        experienceLevel: form.experienceLevel as ICreateJob["experienceLevel"],
        workMode: form.workMode as ICreateJob["workMode"],
        location: form.location || undefined,
        salaryMin: form.salaryMin ? parseInt(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? parseInt(form.salaryMax) : undefined,
        skills: form.skills
          ? form.skills.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        benefits: form.benefits
          ? form.benefits.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        applicationDeadline: form.applicationDeadline || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold">Basic Information</h2>
          <Input
            label="Job Title"
            id="title"
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g., Senior React Developer"
            required
          />
          <Textarea
            label="Description"
            id="description"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Describe the role, responsibilities, and what makes this opportunity exciting..."
            rows={6}
            required
          />
          <Textarea
            label="Requirements (optional)"
            id="requirements"
            value={form.requirements}
            onChange={(e) => update("requirements", e.target.value)}
            placeholder="List the key requirements and qualifications..."
            rows={4}
          />
          {!companiesLoading && companies.length > 0 && (
            <Select
              label="Company"
              id="companyId"
              options={[
                { value: "", label: "None" },
                ...companies.map((c) => ({
                  value: c.id,
                  label: c.name + (c.isDefault ? " (Default)" : ""),
                })),
              ]}
              value={form.companyId}
              onChange={(e) => update("companyId", e.target.value)}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold">Job Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Status"
              id="status"
              options={[
                { value: "DRAFT", label: "Draft" },
                { value: "PUBLISHED", label: "Published" },
                { value: "CLOSED", label: "Closed" },
              ]}
              value={form.status}
              onChange={(e) => update("status", e.target.value)}
            />
            <Select
              label="Job Type"
              id="type"
              options={[
                { value: "FULL_TIME", label: "Full Time" },
                { value: "PART_TIME", label: "Part Time" },
                { value: "CONTRACT", label: "Contract" },
                { value: "FREELANCE", label: "Freelance" },
                { value: "INTERNSHIP", label: "Internship" },
              ]}
              value={form.type}
              onChange={(e) => update("type", e.target.value)}
            />
            <Select
              label="Experience Level"
              id="experienceLevel"
              options={[
                { value: "ENTRY", label: "Entry" },
                { value: "MID", label: "Mid" },
                { value: "SENIOR", label: "Senior" },
                { value: "LEAD", label: "Lead" },
                { value: "EXECUTIVE", label: "Executive" },
              ]}
              value={form.experienceLevel}
              onChange={(e) => update("experienceLevel", e.target.value)}
            />
            <Select
              label="Work Mode"
              id="workMode"
              options={[
                { value: "ONSITE", label: "Onsite" },
                { value: "REMOTE", label: "Remote" },
                { value: "HYBRID", label: "Hybrid" },
              ]}
              value={form.workMode}
              onChange={(e) => update("workMode", e.target.value)}
            />
          </div>
          <Input
            label="Location"
            id="location"
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
            placeholder="e.g., San Francisco, CA or Remote"
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold">Compensation & Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Min Salary (USD)"
              id="salaryMin"
              type="number"
              value={form.salaryMin}
              onChange={(e) => update("salaryMin", e.target.value)}
              placeholder="e.g., 100000"
            />
            <Input
              label="Max Salary (USD)"
              id="salaryMax"
              type="number"
              value={form.salaryMax}
              onChange={(e) => update("salaryMax", e.target.value)}
              placeholder="e.g., 150000"
            />
          </div>
          <Input
            label="Skills (comma-separated)"
            id="skills"
            value={form.skills}
            onChange={(e) => update("skills", e.target.value)}
            placeholder="React, TypeScript, Node.js"
          />
          <Input
            label="Benefits (comma-separated)"
            id="benefits"
            value={form.benefits}
            onChange={(e) => update("benefits", e.target.value)}
            placeholder="Health insurance, 401k, Remote work"
          />
          <Input
            label="Application Deadline"
            id="applicationDeadline"
            type="date"
            value={form.applicationDeadline}
            onChange={(e) => update("applicationDeadline", e.target.value)}
          />
        </CardContent>
      </Card>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

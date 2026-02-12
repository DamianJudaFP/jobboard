"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ICreateCompany, ICompany } from "@jobboard/shared-types";

interface CompanyFormProps {
  initialData?: ICompany;
  onSubmit: (data: ICreateCompany) => Promise<void>;
  submitLabel?: string;
}

export function CompanyForm({
  initialData,
  onSubmit,
  submitLabel = "Create Company",
}: CompanyFormProps) {
  const [form, setForm] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    logoUrl: initialData?.logoUrl || "",
    website: initialData?.website || "",
    location: initialData?.location || "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: form.name,
        description: form.description || undefined,
        logoUrl: form.logoUrl || undefined,
        website: form.website || undefined,
        location: form.location || undefined,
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
          <h2 className="text-lg font-semibold">Company Information</h2>
          <Input
            label="Company Name"
            id="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g., Acme Corp"
            required
          />
          <Textarea
            label="Description (optional)"
            id="description"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Tell candidates about your company..."
            rows={4}
          />
          <Input
            label="Logo URL (optional)"
            id="logoUrl"
            type="url"
            value={form.logoUrl}
            onChange={(e) => update("logoUrl", e.target.value)}
            placeholder="https://example.com/logo.png"
          />
          <Input
            label="Website (optional)"
            id="website"
            type="url"
            value={form.website}
            onChange={(e) => update("website", e.target.value)}
            placeholder="https://example.com"
          />
          <Input
            label="Location (optional)"
            id="location"
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
            placeholder="e.g., San Francisco, CA"
          />
        </CardContent>
      </Card>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

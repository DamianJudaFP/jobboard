"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { useMyApplications, useJobApplications } from "@/hooks/use-applications";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { formatDate, formatEnumLabel } from "@/lib/utils";
import type { ApplicationStatus } from "@jobboard/shared-types";

const statusVariant: Record<string, "default" | "success" | "warning" | "danger" | "info"> = {
  PENDING: "default",
  REVIEWING: "info",
  SHORTLISTED: "info",
  INTERVIEW: "warning",
  OFFERED: "success",
  REJECTED: "danger",
  WITHDRAWN: "default",
};

function ApplicationsContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const jobId = searchParams.get("jobId");

  if (!user) return null;

  if (user.role === "EMPLOYER" && jobId) {
    return <EmployerApplications jobId={jobId} />;
  }

  return <CandidateApplications />;
}

export default function ApplicationsPage() {
  return (
    <Suspense>
      <ApplicationsContent />
    </Suspense>
  );
}

function CandidateApplications() {
  const { applications, loading } = useMyApplications();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>

      <div className="mt-6 space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-gray-200" />
          ))
        ) : applications.length === 0 ? (
          <div className="rounded-lg bg-gray-50 py-12 text-center">
            <p className="text-gray-500">No applications yet.</p>
          </div>
        ) : (
          applications.map((app) => (
            <Card key={app.id}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="font-semibold text-gray-900">
                      {app.job?.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {app.job?.employer?.company} &middot; Applied{" "}
                      {formatDate(app.createdAt)}
                    </p>
                    {app.coverLetter && (
                      <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                        {app.coverLetter}
                      </p>
                    )}
                  </div>
                  <Badge variant={statusVariant[app.status]}>
                    {formatEnumLabel(app.status)}
                  </Badge>
                </div>
                {app.notes && (
                  <p className="mt-2 text-sm text-gray-500 italic">
                    Note from employer: {app.notes}
                  </p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function EmployerApplications({ jobId }: { jobId: string }) {
  const { applications, loading, updateStatus } = useJobApplications(jobId);

  const handleStatusChange = async (appId: string, status: string) => {
    try {
      await updateStatus(appId, { status: status as ApplicationStatus });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
      <p className="mt-1 text-gray-500">
        {applications.length} application{applications.length !== 1 ? "s" : ""} received
      </p>

      <div className="mt-6 space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-gray-200" />
          ))
        ) : applications.length === 0 ? (
          <div className="rounded-lg bg-gray-50 py-12 text-center">
            <p className="text-gray-500">No applications received yet.</p>
          </div>
        ) : (
          applications.map((app) => (
            <Card key={app.id}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="font-semibold text-gray-900">
                      {app.candidate?.firstName} {app.candidate?.lastName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {app.candidate?.email}
                      {app.candidate?.location && ` \u00B7 ${app.candidate.location}`}
                    </p>
                    {app.coverLetter && (
                      <p className="mt-2 text-sm text-gray-600">
                        {app.coverLetter}
                      </p>
                    )}
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary-600 hover:underline"
                      >
                        View Resume
                      </a>
                    )}
                    <p className="text-xs text-gray-400">
                      Applied {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      options={[
                        { value: "PENDING", label: "Pending" },
                        { value: "REVIEWING", label: "Reviewing" },
                        { value: "SHORTLISTED", label: "Shortlisted" },
                        { value: "INTERVIEW", label: "Interview" },
                        { value: "OFFERED", label: "Offered" },
                        { value: "REJECTED", label: "Rejected" },
                      ]}
                      value={app.status}
                      onChange={(e) =>
                        handleStatusChange(app.id, e.target.value)
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

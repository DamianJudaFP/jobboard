"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { IJob } from "@jobboard/shared-types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApplyDialog } from "@/components/applications/apply-dialog";
import { formatSalary, formatDate, formatEnumLabel } from "@/lib/utils";

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { user } = useAuth();
  const [job, setJob] = useState<IJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showApply, setShowApply] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    api
      .get<IJob>(`/jobs/${slug}`)
      .then(setJob)
      .catch((err) => setError(err instanceof Error ? err.message : "Job not found"))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-2/3 rounded bg-gray-200" />
          <div className="h-4 w-1/3 rounded bg-gray-200" />
          <div className="h-64 rounded bg-gray-200" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Job Not Found</h1>
        <p className="mt-2 text-gray-600">{error || "This job listing doesn't exist."}</p>
        <Link href="/jobs" className="mt-4 inline-block text-primary-600 hover:underline">
          Back to Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/jobs" className="mb-4 inline-block text-sm text-primary-600 hover:underline">
        &larr; Back to Jobs
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-6 lg:col-span-2">
          <div>
            <div className="flex items-center gap-4">
              {job.company?.logoUrl && (
                <img
                  src={job.company.logoUrl}
                  alt={job.company.name}
                  className="h-14 w-14 rounded-lg object-cover"
                />
              )}
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
                <p className="mt-1 text-lg text-gray-600">
                  {job.company?.name || job.employer?.company}
                  {(job.company?.location || job.location) &&
                    ` \u00B7 ${job.company?.location || job.location}`}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="info">{formatEnumLabel(job.type)}</Badge>
            <Badge variant="success">{formatEnumLabel(job.workMode)}</Badge>
            <Badge variant="warning">{formatEnumLabel(job.experienceLevel)}</Badge>
          </div>

          <Card>
            <CardContent>
              <h2 className="mb-3 text-lg font-semibold">Description</h2>
              <div className="whitespace-pre-wrap text-gray-700">
                {job.description}
              </div>
            </CardContent>
          </Card>

          {job.requirements && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-lg font-semibold">Requirements</h2>
                <div className="whitespace-pre-wrap text-gray-700">
                  {job.requirements}
                </div>
              </CardContent>
            </Card>
          )}

          {job.skills.length > 0 && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-lg font-semibold">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <Badge key={skill}>{skill}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {job.benefits.length > 0 && (
            <Card>
              <CardContent>
                <h2 className="mb-3 text-lg font-semibold">Benefits</h2>
                <ul className="list-inside list-disc space-y-1 text-gray-700">
                  {job.benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {job.company && (
            <Card>
              <CardContent className="space-y-3">
                <h2 className="text-lg font-semibold">About the Company</h2>
                <div className="flex items-center gap-3">
                  {job.company.logoUrl && (
                    <img
                      src={job.company.logoUrl}
                      alt={job.company.name}
                      className="h-10 w-10 rounded object-cover"
                    />
                  )}
                  <p className="font-medium text-gray-900">{job.company.name}</p>
                </div>
                {job.company.description && (
                  <p className="text-sm text-gray-600">{job.company.description}</p>
                )}
                {job.company.location && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Location</p>
                    <p className="text-sm text-gray-700">{job.company.location}</p>
                  </div>
                )}
                {job.company.website && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Website</p>
                    <a
                      href={job.company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary-600 hover:underline"
                    >
                      {job.company.website}
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          <Card>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Salary</p>
                <p className="text-lg font-semibold">
                  {formatSalary(job.salaryMin, job.salaryMax)}
                </p>
              </div>
              {job.applicationDeadline && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Deadline</p>
                  <p className="font-medium">{formatDate(job.applicationDeadline)}</p>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-500">Posted</p>
                <p className="font-medium">{formatDate(job.createdAt)}</p>
              </div>

              {applied ? (
                <div className="rounded-lg bg-green-50 p-3 text-center text-green-700">
                  Application submitted!
                </div>
              ) : user?.role === "CANDIDATE" ? (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => setShowApply(true)}
                >
                  Apply Now
                </Button>
              ) : !user ? (
                <Link href={`/login?redirect=/jobs/${job.slug}`}>
                  <Button className="w-full" size="lg" variant="outline">
                    Login to Apply
                  </Button>
                </Link>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      {showApply && (
        <ApplyDialog
          jobId={job.id}
          jobTitle={job.title}
          onClose={() => setShowApply(false)}
          onSuccess={() => {
            setShowApply(false);
            setApplied(true);
          }}
        />
      )}
    </div>
  );
}

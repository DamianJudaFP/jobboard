"use client";

import Link from "next/link";
import { useAuth } from "@/providers/auth-provider";
import { useMyJobs } from "@/hooks/use-jobs";
import { useMyApplications } from "@/hooks/use-applications";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  return user.role === "EMPLOYER" ? (
    <EmployerDashboard />
  ) : (
    <CandidateDashboard />
  );
}

function EmployerDashboard() {
  const { jobs, loading } = useMyJobs();

  const publishedCount = jobs.filter((j) => j.status === "PUBLISHED").length;
  const draftCount = jobs.filter((j) => j.status === "DRAFT").length;
  const totalApplications = jobs.reduce(
    (sum, j) => sum + (j._count?.applications || 0),
    0,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Employer Dashboard</h1>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/companies">
            <Button variant="outline">Companies</Button>
          </Link>
          <Link href="/dashboard/jobs/new">
            <Button>Post a Job</Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-gray-200" />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-gray-500">Published Jobs</p>
                <p className="text-3xl font-bold text-gray-900">{publishedCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-gray-500">Draft Jobs</p>
                <p className="text-3xl font-bold text-gray-900">{draftCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-gray-500">Total Applications</p>
                <p className="text-3xl font-bold text-gray-900">{totalApplications}</p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Your Jobs</h2>
              <Link
                href="/dashboard/jobs"
                className="text-sm text-primary-600 hover:underline"
              >
                View All
              </Link>
            </div>
            {jobs.length === 0 ? (
              <div className="mt-4 rounded-lg bg-gray-50 py-8 text-center">
                <p className="text-gray-500">You haven&apos;t posted any jobs yet.</p>
                <Link href="/dashboard/jobs/new">
                  <Button className="mt-3" variant="outline">
                    Create Your First Job
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {jobs.slice(0, 5).map((job) => (
                  <Card key={job.id}>
                    <CardContent className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium text-gray-900">{job.title}</p>
                        <p className="text-sm text-gray-500">
                          {job.status} &middot; {job._count?.applications || 0} applications
                        </p>
                      </div>
                      <Link href={`/dashboard/applications?jobId=${job.id}`}>
                        <Button variant="outline" size="sm">
                          View Applications
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function CandidateDashboard() {
  const { applications, loading } = useMyApplications();

  const pendingCount = applications.filter((a) => a.status === "PENDING").length;
  const interviewCount = applications.filter(
    (a) => a.status === "INTERVIEW" || a.status === "SHORTLISTED",
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <Link href="/jobs">
          <Button>Browse Jobs</Button>
        </Link>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-gray-200" />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-gray-500">Total Applications</p>
                <p className="text-3xl font-bold text-gray-900">{applications.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-3xl font-bold text-gray-900">{pendingCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-gray-500">In Progress</p>
                <p className="text-3xl font-bold text-gray-900">{interviewCount}</p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Applications
              </h2>
              <Link
                href="/dashboard/applications"
                className="text-sm text-primary-600 hover:underline"
              >
                View All
              </Link>
            </div>
            {applications.length === 0 ? (
              <div className="mt-4 rounded-lg bg-gray-50 py-8 text-center">
                <p className="text-gray-500">
                  You haven&apos;t applied to any jobs yet.
                </p>
                <Link href="/jobs">
                  <Button className="mt-3" variant="outline">
                    Browse Jobs
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {applications.slice(0, 5).map((app) => (
                  <Card key={app.id}>
                    <CardContent className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          {app.job?.title}
                        </p>
                        <p className="text-sm text-gray-500">
                          {app.job?.employer?.company} &middot;{" "}
                          {app.status.replace(/_/g, " ")}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

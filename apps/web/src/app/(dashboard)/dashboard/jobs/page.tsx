"use client";

import Link from "next/link";
import { useMyJobs } from "@/hooks/use-jobs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatEnumLabel, formatDate } from "@/lib/utils";

const statusVariant: Record<string, "success" | "warning" | "default" | "danger"> = {
  PUBLISHED: "success",
  DRAFT: "warning",
  CLOSED: "danger",
  ARCHIVED: "default",
};

export default function ManageJobsPage() {
  const { jobs, loading, deleteJob } = useMyJobs();

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await deleteJob(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Jobs</h1>
        <Link href="/dashboard/jobs/new">
          <Button>Post New Job</Button>
        </Link>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-gray-200" />
          ))
        ) : jobs.length === 0 ? (
          <div className="rounded-lg bg-gray-50 py-12 text-center">
            <p className="text-gray-500">No jobs posted yet.</p>
            <Link href="/dashboard/jobs/new">
              <Button className="mt-3" variant="outline">
                Create Your First Job
              </Button>
            </Link>
          </div>
        ) : (
          jobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900">{job.title}</p>
                    <Badge variant={statusVariant[job.status] || "default"}>
                      {formatEnumLabel(job.status)}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">
                    {formatEnumLabel(job.type)} &middot;{" "}
                    {formatEnumLabel(job.workMode)} &middot;{" "}
                    {job._count?.applications || 0} applications &middot;{" "}
                    {formatDate(job.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/dashboard/applications?jobId=${job.id}`}>
                    <Button variant="outline" size="sm">
                      Applications
                    </Button>
                  </Link>
                  <Link href={`/dashboard/jobs/new?edit=${job.id}`}>
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => handleDelete(job.id, job.title)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

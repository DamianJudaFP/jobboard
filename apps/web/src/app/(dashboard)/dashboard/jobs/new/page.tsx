"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMyJobs } from "@/hooks/use-jobs";
import { JobForm } from "@/components/jobs/job-form";
import { api } from "@/lib/api";
import type { IJob, ICreateJob } from "@jobboard/shared-types";

function NewJobForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const { createJob, updateJob } = useMyJobs();
  const [editJob, setEditJob] = useState<IJob | null>(null);
  const [loading, setLoading] = useState(!!editId);

  useEffect(() => {
    if (editId) {
      api
        .get<IJob[]>("/jobs/my/listings")
        .then((jobs) => {
          const found = jobs.find((j) => j.id === editId);
          if (found) setEditJob(found);
        })
        .finally(() => setLoading(false));
    }
  }, [editId]);

  const handleSubmit = async (data: ICreateJob) => {
    if (editId) {
      await updateJob(editId, data);
    } else {
      await createJob(data);
    }
    router.push("/dashboard/jobs");
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        {editId ? "Edit Job" : "Post a New Job"}
      </h1>
      <JobForm
        initialData={editJob || undefined}
        onSubmit={handleSubmit}
        submitLabel={editId ? "Update Job" : "Create Job"}
      />
    </div>
  );
}

export default function NewJobPage() {
  return (
    <Suspense>
      <NewJobForm />
    </Suspense>
  );
}

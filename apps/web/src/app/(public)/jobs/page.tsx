"use client";

import { usePublicJobs } from "@/hooks/use-jobs";
import { JobCard } from "@/components/jobs/job-card";
import { JobFilters } from "@/components/jobs/job-filters";
import { Pagination } from "@/components/ui/pagination";

export default function JobsPage() {
  const { data, loading, error, filters, setFilters } = usePublicJobs();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Browse Jobs</h1>
        <p className="mt-2 text-gray-600">
          Discover your next opportunity from our latest job listings.
        </p>
      </div>

      <JobFilters filters={filters} onFilterChange={setFilters} />

      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-lg bg-gray-200"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-lg bg-red-50 p-4 text-center text-red-600">
            {error}
          </div>
        ) : data && data.data.length > 0 ? (
          <>
            <p className="text-sm text-gray-500">
              {data.total} job{data.total !== 1 ? "s" : ""} found
            </p>
            {data.data.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onPageChange={(page) => setFilters({ ...filters, page })}
            />
          </>
        ) : (
          <div className="rounded-lg bg-gray-50 py-12 text-center">
            <h3 className="text-lg font-medium text-gray-900">No jobs found</h3>
            <p className="mt-1 text-gray-500">
              Try adjusting your search or filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

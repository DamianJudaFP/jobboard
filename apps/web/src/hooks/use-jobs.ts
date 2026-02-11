"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { IJob, ICreateJob, IUpdateJob, IPaginatedResponse, IJobFilters } from "@jobboard/shared-types";

export function usePublicJobs(initialFilters?: IJobFilters) {
  const [data, setData] = useState<IPaginatedResponse<IJob> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<IJobFilters>(initialFilters || {});

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set("search", filters.search);
      if (filters.type) params.set("type", filters.type);
      if (filters.experienceLevel) params.set("experienceLevel", filters.experienceLevel);
      if (filters.workMode) params.set("workMode", filters.workMode);
      if (filters.page) params.set("page", String(filters.page));
      if (filters.limit) params.set("limit", String(filters.limit));

      const qs = params.toString();
      const result = await api.get<IPaginatedResponse<IJob>>(
        `/jobs${qs ? `?${qs}` : ""}`,
      );
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return { data, loading, error, filters, setFilters, refetch: fetchJobs };
}

export function useMyJobs() {
  const [jobs, setJobs] = useState<IJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<IJob[]>("/jobs/my/listings");
      setJobs(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const createJob = async (data: ICreateJob) => {
    const job = await api.post<IJob>("/jobs", data);
    setJobs((prev) => [job, ...prev]);
    return job;
  };

  const updateJob = async (id: string, data: IUpdateJob) => {
    const job = await api.put<IJob>(`/jobs/${id}`, data);
    setJobs((prev) => prev.map((j) => (j.id === id ? job : j)));
    return job;
  };

  const deleteJob = async (id: string) => {
    await api.delete(`/jobs/${id}`);
    setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  return { jobs, loading, error, createJob, updateJob, deleteJob, refetch: fetchJobs };
}

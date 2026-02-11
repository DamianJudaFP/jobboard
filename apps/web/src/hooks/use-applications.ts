"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { IApplication, ICreateApplication, IUpdateApplicationStatus } from "@jobboard/shared-types";

export function useMyApplications() {
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<IApplication[]>("/applications/my");
      setApplications(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load applications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return { applications, loading, error, refetch: fetchApplications };
}

export function useJobApplications(jobId: string) {
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<IApplication[]>(`/applications/job/${jobId}`);
      setApplications(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load applications");
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const updateStatus = async (id: string, data: IUpdateApplicationStatus) => {
    const updated = await api.patch<IApplication>(`/applications/${id}/status`, data);
    setApplications((prev) => prev.map((a) => (a.id === id ? updated : a)));
    return updated;
  };

  return { applications, loading, error, updateStatus, refetch: fetchApplications };
}

export async function applyToJob(data: ICreateApplication): Promise<IApplication> {
  return api.post<IApplication>("/applications", data);
}

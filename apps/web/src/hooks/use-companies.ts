"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type {
  ICompany,
  ICreateCompany,
  IUpdateCompany,
  IPaginatedResponse,
} from "@jobboard/shared-types";

export function useCompanies() {
  const [companies, setCompanies] = useState<ICompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.get<IPaginatedResponse<ICompany>>(
        "/companies/my?limit=100",
      );
      setCompanies(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load companies",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const createCompany = async (data: ICreateCompany) => {
    const company = await api.post<ICompany>("/companies", data);
    setCompanies((prev) => [...prev, company]);
    return company;
  };

  const updateCompany = async (id: string, data: IUpdateCompany) => {
    const company = await api.put<ICompany>(`/companies/${id}`, data);
    setCompanies((prev) => prev.map((c) => (c.id === id ? company : c)));
    return company;
  };

  const deleteCompany = async (id: string) => {
    await api.delete(`/companies/${id}`);
    setCompanies((prev) => prev.filter((c) => c.id !== id));
  };

  const setDefault = async (id: string) => {
    const company = await api.patch<ICompany>(`/companies/${id}/default`);
    setCompanies((prev) =>
      prev.map((c) => ({
        ...c,
        isDefault: c.id === id,
      })),
    );
    return company;
  };

  return {
    companies,
    loading,
    error,
    createCompany,
    updateCompany,
    deleteCompany,
    setDefault,
    refetch: fetchCompanies,
  };
}

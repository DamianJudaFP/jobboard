"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCompanies } from "@/hooks/use-companies";
import { CompanyForm } from "@/components/companies/company-form";
import { PortalManager } from "@/components/companies/portal-manager";
import { api } from "@/lib/api";
import type { ICompany, ICreateCompany } from "@jobboard/shared-types";

function CompanyFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const { createCompany, updateCompany } = useCompanies();
  const [editCompany, setEditCompany] = useState<ICompany | null>(null);
  const [loading, setLoading] = useState(!!editId);

  useEffect(() => {
    if (editId) {
      api
        .get<ICompany>(`/companies/${editId}`)
        .then((company) => setEditCompany(company))
        .catch(() => router.push("/dashboard/companies"))
        .finally(() => setLoading(false));
    }
  }, [editId, router]);

  const handleSubmit = async (data: ICreateCompany) => {
    if (editId) {
      await updateCompany(editId, data);
    } else {
      await createCompany(data);
    }
    router.push("/dashboard/companies");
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
        {editId ? "Edit Company" : "Create a New Company"}
      </h1>
      <CompanyForm
        initialData={editCompany || undefined}
        onSubmit={handleSubmit}
        submitLabel={editId ? "Update Company" : "Create Company"}
      />
      {editCompany && (
        <div className="mt-6">
          <PortalManager
            companyId={editCompany.id}
            initialPortals={editCompany.portals || []}
          />
        </div>
      )}
    </div>
  );
}

export default function NewCompanyPage() {
  return (
    <Suspense>
      <CompanyFormPage />
    </Suspense>
  );
}

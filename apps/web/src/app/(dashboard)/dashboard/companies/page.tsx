"use client";

import Link from "next/link";
import { useCompanies } from "@/hooks/use-companies";
import { CompanyList } from "@/components/companies/company-list";
import { Button } from "@/components/ui/button";

export default function ManageCompaniesPage() {
  const { companies, loading, deleteCompany, setDefault } = useCompanies();

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteCompany(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefault(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to set default");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Companies</h1>
        <Link href="/dashboard/companies/new">
          <Button>New Company</Button>
        </Link>
      </div>

      <div className="mt-6">
        <CompanyList
          companies={companies}
          loading={loading}
          onDelete={handleDelete}
          onSetDefault={handleSetDefault}
        />
      </div>
    </div>
  );
}

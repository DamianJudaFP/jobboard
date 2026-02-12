"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ICompany } from "@jobboard/shared-types";

interface CompanyListProps {
  companies: ICompany[];
  loading: boolean;
  onDelete: (id: string, name: string) => void;
  onSetDefault: (id: string) => void;
}

export function CompanyList({
  companies,
  loading,
  onDelete,
  onSetDefault,
}: CompanyListProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-lg bg-gray-200" />
        ))}
      </div>
    );
  }

  if (companies.length === 0) {
    return (
      <div className="rounded-lg bg-gray-50 py-12 text-center">
        <p className="text-gray-500">No companies created yet.</p>
        <Link href="/dashboard/companies/new">
          <Button className="mt-3" variant="outline">
            Create Your First Company
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {companies.map((company) => (
        <Card key={company.id}>
          <CardContent className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-gray-900">{company.name}</p>
                {company.isDefault && (
                  <Badge variant="success">Default</Badge>
                )}
              </div>
              <p className="text-sm text-gray-500">
                {[company.location, company.website]
                  .filter(Boolean)
                  .join(" \u00b7 ") || "No details"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!company.isDefault && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSetDefault(company.id)}
                >
                  Set Default
                </Button>
              )}
              <Link href={`/dashboard/companies/new?edit=${company.id}`}>
                <Button variant="ghost" size="sm">
                  Edit
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700"
                onClick={() => onDelete(company.id, company.name)}
              >
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

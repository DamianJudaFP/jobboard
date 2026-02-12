"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api";
import type { ICompanyPortal } from "@jobboard/shared-types";

interface PortalManagerProps {
  companyId: string;
  initialPortals: ICompanyPortal[];
}

function isValidUrl(str: string): boolean {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
}

export function PortalManager({ companyId, initialPortals }: PortalManagerProps) {
  const [portals, setPortals] = useState<ICompanyPortal[]>(initialPortals);
  const [domain, setDomain] = useState("");
  const [label, setLabel] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const domainTouched = domain.length > 0;
  const domainValid = isValidUrl(domain);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainValid) {
      setError("Please enter a valid URL (e.g., https://example.com)");
      return;
    }

    setAdding(true);
    setError(null);
    try {
      const portal = await api.post<ICompanyPortal>(
        `/companies/${companyId}/portals`,
        { domain, label: label || undefined },
      );
      setPortals((prev) => [...prev, portal]);
      setDomain("");
      setLabel("");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError("This domain is already configured for this company");
      } else {
        setError(err instanceof Error ? err.message : "Failed to add portal");
      }
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (portalId: string) => {
    try {
      await api.delete(`/companies/${companyId}/portals/${portalId}`);
      setPortals((prev) => prev.filter((p) => p.id !== portalId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove portal");
    }
  };

  return (
    <Card>
      <CardContent className="space-y-4 pt-4">
        <h2 className="text-lg font-semibold">Portal Configurations</h2>

        {portals.length > 0 ? (
          <div className="space-y-2">
            {portals.map((portal) => (
              <div
                key={portal.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {portal.domain}
                  </p>
                  {portal.label && (
                    <p className="text-xs text-gray-500">{portal.label}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => handleRemove(portal.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No portals configured yet.</p>
        )}

        <form onSubmit={handleAdd} className="space-y-3 border-t border-gray-200 pt-4">
          <p className="text-sm font-medium text-gray-700">Add Portal</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="portal-domain"
              placeholder="https://jobs.example.com"
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value);
                setError(null);
              }}
              error={domainTouched && !domainValid ? "Enter a valid URL" : undefined}
              required
            />
            <Input
              id="portal-label"
              placeholder="Label (optional)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" variant="outline" size="sm" disabled={adding || !domainValid}>
            {adding ? "Adding..." : "Add Portal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

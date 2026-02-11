"use client";

import { useState } from "react";
import type { IJobFilters } from "@jobboard/shared-types";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface JobFiltersProps {
  filters: IJobFilters;
  onFilterChange: (filters: IJobFilters) => void;
}

export function JobFilters({ filters, onFilterChange }: JobFiltersProps) {
  const [search, setSearch] = useState(filters.search || "");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({ ...filters, search, page: 1 });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          placeholder="Search jobs, skills, keywords..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Button type="submit">Search</Button>
      </form>

      <div className="flex flex-wrap gap-3">
        <Select
          options={[
            { value: "", label: "All Types" },
            { value: "FULL_TIME", label: "Full Time" },
            { value: "PART_TIME", label: "Part Time" },
            { value: "CONTRACT", label: "Contract" },
            { value: "FREELANCE", label: "Freelance" },
            { value: "INTERNSHIP", label: "Internship" },
          ]}
          value={filters.type || ""}
          onChange={(e) =>
            onFilterChange({
              ...filters,
              type: e.target.value as IJobFilters["type"],
              page: 1,
            })
          }
        />
        <Select
          options={[
            { value: "", label: "All Levels" },
            { value: "ENTRY", label: "Entry" },
            { value: "MID", label: "Mid" },
            { value: "SENIOR", label: "Senior" },
            { value: "LEAD", label: "Lead" },
            { value: "EXECUTIVE", label: "Executive" },
          ]}
          value={filters.experienceLevel || ""}
          onChange={(e) =>
            onFilterChange({
              ...filters,
              experienceLevel: e.target.value as IJobFilters["experienceLevel"],
              page: 1,
            })
          }
        />
        <Select
          options={[
            { value: "", label: "All Work Modes" },
            { value: "REMOTE", label: "Remote" },
            { value: "HYBRID", label: "Hybrid" },
            { value: "ONSITE", label: "Onsite" },
          ]}
          value={filters.workMode || ""}
          onChange={(e) =>
            onFilterChange({
              ...filters,
              workMode: e.target.value as IJobFilters["workMode"],
              page: 1,
            })
          }
        />
        {(filters.search || filters.type || filters.experienceLevel || filters.workMode) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              onFilterChange({ page: 1 });
            }}
          >
            Clear Filters
          </Button>
        )}
      </div>
    </div>
  );
}

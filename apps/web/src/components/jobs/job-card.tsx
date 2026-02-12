import Link from "next/link";
import type { IJob } from "@jobboard/shared-types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatSalary, formatDate, formatEnumLabel } from "@/lib/utils";

const workModeBadge = {
  REMOTE: "success" as const,
  HYBRID: "warning" as const,
  ONSITE: "info" as const,
};

export function JobCard({ job }: { job: IJob }) {
  return (
    <Link href={`/jobs/${job.slug}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardContent className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {job.company?.logoUrl && (
                <img
                  src={job.company.logoUrl}
                  alt={job.company.name}
                  className="h-10 w-10 rounded object-cover"
                />
              )}
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                <p className="text-sm text-gray-500">
                  {job.company?.name || job.employer?.company || "Company"}
                  {(job.company?.location || job.location) &&
                    ` \u00B7 ${job.company?.location || job.location}`}
                </p>
              </div>
            </div>
            <Badge variant={workModeBadge[job.workMode]}>
              {formatEnumLabel(job.workMode)}
            </Badge>
          </div>

          <p className="line-clamp-2 text-sm text-gray-600">
            {job.description}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((skill) => (
              <Badge key={skill} variant="default">
                {skill}
              </Badge>
            ))}
            {job.skills.length > 4 && (
              <Badge variant="default">+{job.skills.length - 4}</Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex gap-3">
              <span>{formatEnumLabel(job.type)}</span>
              <span>{formatEnumLabel(job.experienceLevel)}</span>
            </div>
            <div className="flex items-center gap-3">
              <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
              <span>{formatDate(job.createdAt)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

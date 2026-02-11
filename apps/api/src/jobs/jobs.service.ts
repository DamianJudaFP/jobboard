import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import * as crypto from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { CreateJobDto } from "./dto/create-job.dto";
import { UpdateJobDto } from "./dto/update-job.dto";
import { JobFiltersDto } from "./dto/job-filters.dto";

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  async findPublished(filters: JobFiltersDto) {
    const { search, type, experienceLevel, workMode, page = 1, limit = 10 } = filters;

    const where: Record<string, unknown> = { status: "PUBLISHED" };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { skills: { hasSome: [search] } },
      ];
    }
    if (type) where.type = type;
    if (experienceLevel) where.experienceLevel = experienceLevel;
    if (workMode) where.workMode = workMode;

    const [data, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        include: {
          employer: {
            select: { id: true, firstName: true, lastName: true, company: true },
          },
          _count: { select: { applications: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.job.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findBySlug(slug: string) {
    const job = await this.prisma.job.findUnique({
      where: { slug },
      include: {
        employer: {
          select: { id: true, firstName: true, lastName: true, company: true, location: true },
        },
        _count: { select: { applications: true } },
      },
    });
    if (!job) {
      throw new NotFoundException("Job not found");
    }
    return job;
  }

  async findMyListings(employerId: string) {
    return this.prisma.job.findMany({
      where: { employerId },
      include: {
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(employerId: string, dto: CreateJobDto) {
    const slug = this.generateSlug(dto.title);

    return this.prisma.job.create({
      data: {
        ...dto,
        slug,
        applicationDeadline: dto.applicationDeadline
          ? new Date(dto.applicationDeadline)
          : undefined,
        employerId,
      } as Parameters<typeof this.prisma.job.create>[0]["data"],
    });
  }

  async update(id: string, employerId: string, dto: UpdateJobDto) {
    const job = await this.prisma.job.findUnique({ where: { id } });
    if (!job) {
      throw new NotFoundException("Job not found");
    }
    if (job.employerId !== employerId) {
      throw new ForbiddenException("You can only update your own jobs");
    }

    return this.prisma.job.update({
      where: { id },
      data: {
        ...dto,
        applicationDeadline: dto.applicationDeadline
          ? new Date(dto.applicationDeadline)
          : undefined,
      } as Parameters<typeof this.prisma.job.update>[0]["data"],
    });
  }

  async remove(id: string, employerId: string) {
    const job = await this.prisma.job.findUnique({ where: { id } });
    if (!job) {
      throw new NotFoundException("Job not found");
    }
    if (job.employerId !== employerId) {
      throw new ForbiddenException("You can only delete your own jobs");
    }

    await this.prisma.job.delete({ where: { id } });
    return { message: "Job deleted" };
  }

  private generateSlug(title: string): string {
    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const suffix = crypto.randomBytes(4).toString("hex");
    return `${base}-${suffix}`;
  }
}

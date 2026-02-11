import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateApplicationDto } from "./dto/create-application.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  async create(candidateId: string, dto: CreateApplicationDto) {
    const job = await this.prisma.job.findUnique({
      where: { id: dto.jobId },
    });
    if (!job) {
      throw new NotFoundException("Job not found");
    }
    if (job.status !== "PUBLISHED") {
      throw new BadRequestException("This job is not accepting applications");
    }

    const existing = await this.prisma.application.findUnique({
      where: {
        jobId_candidateId: {
          jobId: dto.jobId,
          candidateId,
        },
      },
    });
    if (existing) {
      throw new ConflictException("You have already applied to this job");
    }

    return this.prisma.application.create({
      data: {
        jobId: dto.jobId,
        candidateId,
        coverLetter: dto.coverLetter,
        resumeUrl: dto.resumeUrl,
      },
      include: {
        job: {
          select: { id: true, title: true, slug: true },
        },
      },
    });
  }

  async findMyApplications(candidateId: string) {
    return this.prisma.application.findMany({
      where: { candidateId },
      include: {
        job: {
          include: {
            employer: {
              select: { company: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findByJob(jobId: string, employerId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
    });
    if (!job) {
      throw new NotFoundException("Job not found");
    }
    if (job.employerId !== employerId) {
      throw new ForbiddenException("You can only view applications for your own jobs");
    }

    return this.prisma.application.findMany({
      where: { jobId },
      include: {
        candidate: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            location: true,
            resumeUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async updateStatus(id: string, employerId: string, dto: UpdateStatusDto) {
    const application = await this.prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });
    if (!application) {
      throw new NotFoundException("Application not found");
    }
    if (application.job.employerId !== employerId) {
      throw new ForbiddenException("You can only update applications for your own jobs");
    }

    return this.prisma.application.update({
      where: { id },
      data: {
        status: dto.status as Parameters<typeof this.prisma.application.update>[0]["data"]["status"],
        notes: dto.notes,
      },
      include: {
        candidate: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }
}

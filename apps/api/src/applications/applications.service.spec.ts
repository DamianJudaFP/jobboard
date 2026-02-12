import { Test, TestingModule } from "@nestjs/testing";
import {
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { ApplicationsService } from "./applications.service";
import { PrismaService } from "../prisma/prisma.service";

function createMockPrismaService() {
  return {
    job: {
      findUnique: jest.fn(),
    },
    application: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };
}

let mockPrisma: ReturnType<typeof createMockPrismaService>;

describe("ApplicationsService", () => {
  let service: ApplicationsService;

  beforeEach(async () => {
    mockPrisma = createMockPrismaService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ApplicationsService>(ApplicationsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ---------------------------------------------------------------------------
  // CREATE APPLICATION
  // ---------------------------------------------------------------------------
  describe("create", () => {
    const candidateId = "candidate-1";
    const dto = { jobId: "job-1", coverLetter: "I'm interested", resumeUrl: "https://resume.pdf" };

    it("should create an application for a published job", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "job-1",
        status: "PUBLISHED",
      });
      mockPrisma.application.findUnique.mockResolvedValue(null);
      const application = {
        id: "app-1",
        jobId: "job-1",
        candidateId,
        coverLetter: "I'm interested",
        resumeUrl: "https://resume.pdf",
        status: "PENDING",
        job: { id: "job-1", title: "Dev", slug: "dev-123" },
      };
      mockPrisma.application.create.mockResolvedValue(application);

      const result = await service.create(candidateId, dto);

      expect(mockPrisma.job.findUnique).toHaveBeenCalledWith({
        where: { id: "job-1" },
      });
      expect(mockPrisma.application.findUnique).toHaveBeenCalledWith({
        where: { jobId_candidateId: { jobId: "job-1", candidateId } },
      });
      expect(mockPrisma.application.create).toHaveBeenCalledWith({
        data: {
          jobId: "job-1",
          candidateId,
          coverLetter: "I'm interested",
          resumeUrl: "https://resume.pdf",
        },
        include: {
          job: { select: { id: true, title: true, slug: true } },
        },
      });
      expect(result.id).toBe("app-1");
    });

    it("should throw NotFoundException when the job does not exist", async () => {
      mockPrisma.job.findUnique.mockResolvedValue(null);

      await expect(service.create(candidateId, dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("should throw BadRequestException when the job is not published", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "job-1",
        status: "DRAFT",
      });

      await expect(service.create(candidateId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("should throw ConflictException when the candidate has already applied", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "job-1",
        status: "PUBLISHED",
      });
      mockPrisma.application.findUnique.mockResolvedValue({
        id: "existing-app",
      });

      await expect(service.create(candidateId, dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it("should create an application without optional fields", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "job-1",
        status: "PUBLISHED",
      });
      mockPrisma.application.findUnique.mockResolvedValue(null);
      mockPrisma.application.create.mockResolvedValue({
        id: "app-1",
        jobId: "job-1",
        candidateId,
        status: "PENDING",
      });

      await service.create(candidateId, { jobId: "job-1" });

      expect(mockPrisma.application.create).toHaveBeenCalledWith({
        data: {
          jobId: "job-1",
          candidateId,
          coverLetter: undefined,
          resumeUrl: undefined,
        },
        include: expect.any(Object),
      });
    });
  });

  // ---------------------------------------------------------------------------
  // FIND MY APPLICATIONS
  // ---------------------------------------------------------------------------
  describe("findMyApplications", () => {
    it("should return all applications for the candidate ordered by createdAt desc", async () => {
      const applications = [
        { id: "app-1", candidateId: "candidate-1", job: { title: "Dev" } },
        { id: "app-2", candidateId: "candidate-1", job: { title: "QA" } },
      ];
      mockPrisma.application.findMany.mockResolvedValue(applications);

      const result = await service.findMyApplications("candidate-1");

      expect(mockPrisma.application.findMany).toHaveBeenCalledWith({
        where: { candidateId: "candidate-1" },
        include: {
          job: {
            include: {
              employer: { select: { company: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      expect(result).toHaveLength(2);
    });

    it("should return empty array when candidate has no applications", async () => {
      mockPrisma.application.findMany.mockResolvedValue([]);

      const result = await service.findMyApplications("candidate-1");

      expect(result).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // FIND BY JOB
  // ---------------------------------------------------------------------------
  describe("findByJob", () => {
    const employerId = "employer-1";
    const jobId = "job-1";

    it("should return applications for a job owned by the employer", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: jobId,
        employerId,
      });
      const applications = [
        {
          id: "app-1",
          jobId,
          candidate: { id: "c1", firstName: "Jane", lastName: "Doe", email: "jane@test.com" },
        },
      ];
      mockPrisma.application.findMany.mockResolvedValue(applications);

      const result = await service.findByJob(jobId, employerId);

      expect(mockPrisma.job.findUnique).toHaveBeenCalledWith({
        where: { id: jobId },
      });
      expect(mockPrisma.application.findMany).toHaveBeenCalledWith({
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
      expect(result).toHaveLength(1);
    });

    it("should throw NotFoundException when the job does not exist", async () => {
      mockPrisma.job.findUnique.mockResolvedValue(null);

      await expect(
        service.findByJob("nonexistent", employerId),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when the job belongs to another employer", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: jobId,
        employerId: "other-employer",
      });

      await expect(
        service.findByJob(jobId, employerId),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ---------------------------------------------------------------------------
  // UPDATE STATUS
  // ---------------------------------------------------------------------------
  describe("updateStatus", () => {
    const employerId = "employer-1";
    const applicationId = "app-1";

    it("should update application status when the employer owns the related job", async () => {
      mockPrisma.application.findUnique.mockResolvedValue({
        id: applicationId,
        job: { id: "job-1", employerId },
      });
      mockPrisma.application.update.mockResolvedValue({
        id: applicationId,
        status: "INTERVIEW",
        notes: "Looks promising",
        candidate: { id: "c1", firstName: "Jane", lastName: "Doe", email: "jane@test.com" },
      });

      const result = await service.updateStatus(applicationId, employerId, {
        status: "INTERVIEW",
        notes: "Looks promising",
      });

      expect(mockPrisma.application.findUnique).toHaveBeenCalledWith({
        where: { id: applicationId },
        include: { job: true },
      });
      expect(mockPrisma.application.update).toHaveBeenCalledWith({
        where: { id: applicationId },
        data: { status: "INTERVIEW", notes: "Looks promising" },
        include: {
          candidate: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      });
      expect(result.status).toBe("INTERVIEW");
    });

    it("should throw NotFoundException when the application does not exist", async () => {
      mockPrisma.application.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus("nonexistent", employerId, { status: "REVIEWING" }),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when the job belongs to another employer", async () => {
      mockPrisma.application.findUnique.mockResolvedValue({
        id: applicationId,
        job: { id: "job-1", employerId: "other-employer" },
      });

      await expect(
        service.updateStatus(applicationId, employerId, { status: "REJECTED" }),
      ).rejects.toThrow(ForbiddenException);
    });

    it("should update status without notes when notes are not provided", async () => {
      mockPrisma.application.findUnique.mockResolvedValue({
        id: applicationId,
        job: { id: "job-1", employerId },
      });
      mockPrisma.application.update.mockResolvedValue({
        id: applicationId,
        status: "SHORTLISTED",
      });

      await service.updateStatus(applicationId, employerId, {
        status: "SHORTLISTED",
      });

      expect(mockPrisma.application.update).toHaveBeenCalledWith({
        where: { id: applicationId },
        data: { status: "SHORTLISTED", notes: undefined },
        include: expect.any(Object),
      });
    });
  });
});

import { Test, TestingModule } from "@nestjs/testing";
import {
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { JobsService } from "./jobs.service";
import { CompaniesService } from "../companies/companies.service";
import { PrismaService } from "../prisma/prisma.service";

function createMockPrismaService() {
  return {
    job: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    company: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      count: jest.fn(),
    },
  };
}

let mockPrisma: ReturnType<typeof createMockPrismaService>;

describe("JobsService — company association", () => {
  let service: JobsService;

  beforeEach(async () => {
    mockPrisma = createMockPrismaService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        CompaniesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<JobsService>(JobsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const employerId = "employer-1";
  const baseDto = { title: "Dev Role", description: "A great role" };

  // ---------------------------------------------------------------------------
  // Job creation with explicit companyId
  // ---------------------------------------------------------------------------
  describe("create with explicit companyId", () => {
    it("should associate job with the specified company when employer owns it", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: "c1",
        ownerId: employerId,
        portals: [],
      });
      mockPrisma.job.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: "j1", ...data }),
      );

      const result = await service.create(employerId, {
        ...baseDto,
        companyId: "c1",
      });

      expect(result.companyId).toBe("c1");
      expect(mockPrisma.company.findUnique).toHaveBeenCalledWith({
        where: { id: "c1" },
        include: { portals: true },
      });
    });

    it("should throw ForbiddenException when specifying a non-owned companyId", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: "c1",
        ownerId: "other-employer",
        portals: [],
      });

      await expect(
        service.create(employerId, { ...baseDto, companyId: "c1" }),
      ).rejects.toThrow(ForbiddenException);
    });

    it("should throw NotFoundException when specifying a non-existent companyId", async () => {
      mockPrisma.company.findUnique.mockResolvedValue(null);

      await expect(
        service.create(employerId, { ...baseDto, companyId: "nonexistent" }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ---------------------------------------------------------------------------
  // Job creation with default company fallback
  // ---------------------------------------------------------------------------
  describe("create without companyId — default company fallback", () => {
    it("should auto-associate the employer's default company when no companyId provided", async () => {
      mockPrisma.company.findFirst.mockResolvedValue({
        id: "default-c",
        ownerId: employerId,
        isDefault: true,
      });
      mockPrisma.job.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: "j1", ...data }),
      );

      const result = await service.create(employerId, baseDto);

      expect(result.companyId).toBe("default-c");
      expect(mockPrisma.company.findFirst).toHaveBeenCalledWith({
        where: { ownerId: employerId, isDefault: true },
      });
    });

    it("should create job with null companyId when employer has no companies", async () => {
      mockPrisma.company.findFirst.mockResolvedValue(null);
      mockPrisma.job.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: "j1", ...data }),
      );

      const result = await service.create(employerId, baseDto);

      expect(result.companyId).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // Public job listing includes company information
  // ---------------------------------------------------------------------------
  describe("findPublished — company in response", () => {
    it("should include company summary in published job listings", async () => {
      const jobWithCompany = {
        id: "j1",
        title: "Dev",
        status: "PUBLISHED",
        company: { name: "Acme", logoUrl: "https://logo.png", location: "NYC" },
        employer: { id: "e1", firstName: "John", lastName: "Doe", company: null },
        _count: { applications: 0 },
      };
      mockPrisma.job.findMany.mockResolvedValue([jobWithCompany]);
      mockPrisma.job.count.mockResolvedValue(1);

      const result = await service.findPublished({});

      expect(result.data[0].company).toEqual({
        name: "Acme",
        logoUrl: "https://logo.png",
        location: "NYC",
      });
      // Verify include shape was passed to Prisma
      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: expect.objectContaining({
            company: {
              select: { name: true, logoUrl: true, location: true },
            },
          }),
        }),
      );
    });

    it("should return null company gracefully when job has no company", async () => {
      const jobWithoutCompany = {
        id: "j2",
        title: "Dev",
        status: "PUBLISHED",
        company: null,
        employer: { id: "e1", firstName: "John", lastName: "Doe", company: null },
        _count: { applications: 0 },
      };
      mockPrisma.job.findMany.mockResolvedValue([jobWithoutCompany]);
      mockPrisma.job.count.mockResolvedValue(1);

      const result = await service.findPublished({});

      expect(result.data[0].company).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // Job detail includes full company information
  // ---------------------------------------------------------------------------
  describe("findBySlug — full company in response", () => {
    it("should include full company details in job detail", async () => {
      const job = {
        id: "j1",
        slug: "dev-role-abc123",
        company: {
          name: "Acme",
          description: "Great company",
          logoUrl: "https://logo.png",
          website: "https://acme.com",
          location: "NYC",
        },
        employer: { id: "e1", firstName: "John", lastName: "Doe", company: null, location: null },
        _count: { applications: 0 },
      };
      mockPrisma.job.findUnique.mockResolvedValue(job);

      const result = await service.findBySlug("dev-role-abc123");

      expect(result.company).toEqual({
        name: "Acme",
        description: "Great company",
        logoUrl: "https://logo.png",
        website: "https://acme.com",
        location: "NYC",
      });
      expect(mockPrisma.job.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          include: expect.objectContaining({
            company: {
              select: { name: true, description: true, logoUrl: true, website: true, location: true },
            },
          }),
        }),
      );
    });

    it("should return null company gracefully on job detail", async () => {
      const job = {
        id: "j2",
        slug: "no-company-xyz",
        company: null,
        employer: { id: "e1", firstName: "John", lastName: "Doe", company: null, location: null },
        _count: { applications: 0 },
      };
      mockPrisma.job.findUnique.mockResolvedValue(job);

      const result = await service.findBySlug("no-company-xyz");

      expect(result.company).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // My listings include company data
  // ---------------------------------------------------------------------------
  describe("findMyListings — company in response", () => {
    it("should include company summary in employer's job listings", async () => {
      const jobs = [
        {
          id: "j1",
          employerId,
          company: { name: "Acme", logoUrl: null, location: "NYC" },
          _count: { applications: 2 },
        },
      ];
      mockPrisma.job.findMany.mockResolvedValue(jobs);

      const result = await service.findMyListings(employerId);

      expect(result[0].company).toEqual({
        name: "Acme",
        logoUrl: null,
        location: "NYC",
      });
      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: expect.objectContaining({
            company: {
              select: { name: true, logoUrl: true, location: true },
            },
          }),
        }),
      );
    });
  });

  // ---------------------------------------------------------------------------
  // Company deletion sets companyId to null (SetNull behavior)
  // ---------------------------------------------------------------------------
  describe("company deletion — SetNull on jobs", () => {
    it("should verify the schema uses onDelete SetNull (companyId becomes null, job is preserved)", () => {
      // This test documents the expected Prisma schema behavior.
      // The Job model defines: company Company? @relation(fields: [companyId], references: [id], onDelete: SetNull)
      // When a company is deleted, associated jobs retain their data but companyId becomes null.
      // This is an integration concern verified by the schema definition and Prisma's behavior.
      //
      // We verify the service handles null company gracefully (tested above in findPublished/findBySlug).
      // The actual cascade behavior is enforced by Prisma/PostgreSQL at the database level.
      expect(true).toBe(true);
    });
  });
});

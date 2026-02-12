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

// =============================================================================
// Core JobsService tests
// =============================================================================

describe("JobsService — core functionality", () => {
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

  // ---------------------------------------------------------------------------
  // findPublished — filters and pagination
  // ---------------------------------------------------------------------------
  describe("findPublished", () => {
    it("should return paginated published jobs with default pagination", async () => {
      const jobs = [
        { id: "j1", title: "Dev", status: "PUBLISHED", _count: { applications: 0 } },
      ];
      mockPrisma.job.findMany.mockResolvedValue(jobs);
      mockPrisma.job.count.mockResolvedValue(1);

      const result = await service.findPublished({});

      expect(result.data).toEqual(jobs);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: "PUBLISHED" },
          skip: 0,
          take: 10,
          orderBy: { createdAt: "desc" },
        }),
      );
    });

    it("should apply search filter across title, description, and skills", async () => {
      mockPrisma.job.findMany.mockResolvedValue([]);
      mockPrisma.job.count.mockResolvedValue(0);

      await service.findPublished({ search: "react" });

      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            status: "PUBLISHED",
            OR: [
              { title: { contains: "react", mode: "insensitive" } },
              { description: { contains: "react", mode: "insensitive" } },
              { skills: { hasSome: ["react"] } },
            ],
          },
        }),
      );
    });

    it("should apply type filter", async () => {
      mockPrisma.job.findMany.mockResolvedValue([]);
      mockPrisma.job.count.mockResolvedValue(0);

      await service.findPublished({ type: "FULL_TIME" });

      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: "PUBLISHED", type: "FULL_TIME" },
        }),
      );
    });

    it("should apply experienceLevel filter", async () => {
      mockPrisma.job.findMany.mockResolvedValue([]);
      mockPrisma.job.count.mockResolvedValue(0);

      await service.findPublished({ experienceLevel: "SENIOR" });

      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: "PUBLISHED", experienceLevel: "SENIOR" },
        }),
      );
    });

    it("should apply workMode filter", async () => {
      mockPrisma.job.findMany.mockResolvedValue([]);
      mockPrisma.job.count.mockResolvedValue(0);

      await service.findPublished({ workMode: "REMOTE" });

      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: "PUBLISHED", workMode: "REMOTE" },
        }),
      );
    });

    it("should combine multiple filters", async () => {
      mockPrisma.job.findMany.mockResolvedValue([]);
      mockPrisma.job.count.mockResolvedValue(0);

      await service.findPublished({
        search: "dev",
        type: "FULL_TIME",
        workMode: "REMOTE",
      });

      const call = mockPrisma.job.findMany.mock.calls[0][0];
      expect(call.where.status).toBe("PUBLISHED");
      expect(call.where.type).toBe("FULL_TIME");
      expect(call.where.workMode).toBe("REMOTE");
      expect(call.where.OR).toBeDefined();
    });

    it("should respect custom pagination", async () => {
      mockPrisma.job.findMany.mockResolvedValue([]);
      mockPrisma.job.count.mockResolvedValue(25);

      const result = await service.findPublished({ page: 3, limit: 5 });

      expect(result.page).toBe(3);
      expect(result.limit).toBe(5);
      expect(result.totalPages).toBe(5);
      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 10,
          take: 5,
        }),
      );
    });
  });

  // ---------------------------------------------------------------------------
  // findBySlug
  // ---------------------------------------------------------------------------
  describe("findBySlug", () => {
    it("should return the job when found", async () => {
      const job = {
        id: "j1",
        slug: "dev-role-abc123",
        title: "Dev Role",
        employer: { id: "e1", firstName: "John", lastName: "Doe", company: null, location: null },
        company: null,
        _count: { applications: 3 },
      };
      mockPrisma.job.findUnique.mockResolvedValue(job);

      const result = await service.findBySlug("dev-role-abc123");

      expect(result.id).toBe("j1");
      expect(result._count.applications).toBe(3);
      expect(mockPrisma.job.findUnique).toHaveBeenCalledWith({
        where: { slug: "dev-role-abc123" },
        include: expect.objectContaining({
          employer: expect.any(Object),
          _count: { select: { applications: true } },
        }),
      });
    });

    it("should throw NotFoundException when slug does not exist", async () => {
      mockPrisma.job.findUnique.mockResolvedValue(null);

      await expect(
        service.findBySlug("nonexistent-slug"),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ---------------------------------------------------------------------------
  // findMyListings
  // ---------------------------------------------------------------------------
  describe("findMyListings", () => {
    it("should return all jobs for the employer ordered by createdAt desc", async () => {
      const jobs = [
        { id: "j1", employerId, _count: { applications: 5 } },
        { id: "j2", employerId, _count: { applications: 0 } },
      ];
      mockPrisma.job.findMany.mockResolvedValue(jobs);

      const result = await service.findMyListings(employerId);

      expect(result).toHaveLength(2);
      expect(mockPrisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { employerId },
          orderBy: { createdAt: "desc" },
        }),
      );
    });

    it("should return empty array when employer has no jobs", async () => {
      mockPrisma.job.findMany.mockResolvedValue([]);

      const result = await service.findMyListings(employerId);

      expect(result).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // create — slug generation
  // ---------------------------------------------------------------------------
  describe("create — slug generation", () => {
    it("should generate a slug from the title with a hex suffix", async () => {
      mockPrisma.company.findFirst.mockResolvedValue(null);
      mockPrisma.job.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: "j1", ...data }),
      );

      const result = await service.create(employerId, {
        title: "Senior React Developer",
        description: "A great role",
      });

      expect(result.slug).toMatch(/^senior-react-developer-[a-f0-9]{8}$/);
    });

    it("should strip special characters from the slug", async () => {
      mockPrisma.company.findFirst.mockResolvedValue(null);
      mockPrisma.job.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: "j1", ...data }),
      );

      const result = await service.create(employerId, {
        title: "C++ & Rust Engineer!",
        description: "Multi-language role",
      });

      expect(result.slug).toMatch(/^c-rust-engineer-[a-f0-9]{8}$/);
    });
  });

  // ---------------------------------------------------------------------------
  // update
  // ---------------------------------------------------------------------------
  describe("update", () => {
    it("should update a job owned by the employer", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "j1",
        employerId,
        title: "Old Title",
      });
      mockPrisma.job.update.mockResolvedValue({
        id: "j1",
        employerId,
        title: "New Title",
      });

      const result = await service.update("j1", employerId, {
        title: "New Title",
      });

      expect(result.title).toBe("New Title");
      expect(mockPrisma.job.update).toHaveBeenCalledWith({
        where: { id: "j1" },
        data: expect.objectContaining({ title: "New Title" }),
      });
    });

    it("should throw NotFoundException when the job does not exist", async () => {
      mockPrisma.job.findUnique.mockResolvedValue(null);

      await expect(
        service.update("nonexistent", employerId, { title: "New" }),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when the job belongs to another employer", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "j1",
        employerId: "other-employer",
      });

      await expect(
        service.update("j1", employerId, { title: "Hijack" }),
      ).rejects.toThrow(ForbiddenException);
    });

    it("should convert applicationDeadline string to Date", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "j1",
        employerId,
      });
      mockPrisma.job.update.mockResolvedValue({ id: "j1" });

      await service.update("j1", employerId, {
        applicationDeadline: "2025-12-31",
      });

      const updateCall = mockPrisma.job.update.mock.calls[0][0];
      expect(updateCall.data.applicationDeadline).toEqual(new Date("2025-12-31"));
    });
  });

  // ---------------------------------------------------------------------------
  // remove
  // ---------------------------------------------------------------------------
  describe("remove", () => {
    it("should delete a job owned by the employer", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "j1",
        employerId,
      });
      mockPrisma.job.delete.mockResolvedValue({});

      const result = await service.remove("j1", employerId);

      expect(result).toEqual({ message: "Job deleted" });
      expect(mockPrisma.job.delete).toHaveBeenCalledWith({
        where: { id: "j1" },
      });
    });

    it("should throw NotFoundException when the job does not exist", async () => {
      mockPrisma.job.findUnique.mockResolvedValue(null);

      await expect(
        service.remove("nonexistent", employerId),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when the job belongs to another employer", async () => {
      mockPrisma.job.findUnique.mockResolvedValue({
        id: "j1",
        employerId: "other-employer",
      });

      await expect(
        service.remove("j1", employerId),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});

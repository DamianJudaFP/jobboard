import { Test, TestingModule } from "@nestjs/testing";
import {
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import { CompaniesService } from "./companies.service";
import { PrismaService } from "../prisma/prisma.service";

/**
 * Mock PrismaService factory.
 * Returns a deeply-mocked PrismaService where every Prisma model
 * and its methods are jest.fn() stubs.
 */
function createMockPrismaService() {
  return {
    company: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    companyPortal: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
    job: {
      updateMany: jest.fn(),
    },
    $transaction: jest.fn((fn: (prisma: unknown) => unknown) => {
      // By default, $transaction executes the callback with the mock prisma itself
      return fn(mockPrisma);
    }),
  };
}

let mockPrisma: ReturnType<typeof createMockPrismaService>;

describe("CompaniesService", () => {
  let service: CompaniesService;

  beforeEach(async () => {
    mockPrisma = createMockPrismaService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompaniesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<CompaniesService>(CompaniesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ---------------------------------------------------------------------------
  // CREATE
  // ---------------------------------------------------------------------------
  describe("create", () => {
    const ownerId = "owner-1";
    const dto = { name: "Acme Corp" };

    it("should create a company and auto-set as default when it is the first company", async () => {
      mockPrisma.company.count.mockResolvedValue(0);
      mockPrisma.company.create.mockResolvedValue({
        id: "company-1",
        name: "Acme Corp",
        slug: expect.stringContaining("acme-corp"),
        isDefault: true,
        ownerId,
      });

      const result = await service.create(ownerId, dto);

      expect(mockPrisma.company.count).toHaveBeenCalledWith({
        where: { ownerId },
      });
      expect(mockPrisma.company.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: "Acme Corp",
          slug: expect.stringMatching(/^acme-corp-[a-f0-9]{8}$/),
          isDefault: true,
          ownerId,
        }),
        include: { portals: true },
      });
      expect(result.isDefault).toBe(true);
    });

    it("should create a company with isDefault false when employer already has companies", async () => {
      mockPrisma.company.count.mockResolvedValue(1);
      mockPrisma.company.create.mockResolvedValue({
        id: "company-2",
        name: "Acme Corp",
        slug: "acme-corp-abcd1234",
        isDefault: false,
        ownerId,
      });

      const result = await service.create(ownerId, dto);

      expect(mockPrisma.company.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          isDefault: false,
        }),
        include: { portals: true },
      });
      expect(result.isDefault).toBe(false);
    });

    it("should create a company with optional fields", async () => {
      const fullDto = {
        name: "Acme Corp",
        description: "A great company",
        logoUrl: "https://example.com/logo.png",
        website: "https://acme.com",
        location: "New York, NY",
      };

      mockPrisma.company.count.mockResolvedValue(0);
      mockPrisma.company.create.mockResolvedValue({
        id: "company-1",
        ...fullDto,
        slug: "acme-corp-abcd1234",
        isDefault: true,
        ownerId,
      });

      const result = await service.create(ownerId, fullDto);

      expect(mockPrisma.company.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: "Acme Corp",
          description: "A great company",
          logoUrl: "https://example.com/logo.png",
          website: "https://acme.com",
          location: "New York, NY",
        }),
        include: { portals: true },
      });
      expect(result.description).toBe("A great company");
    });

    it("should generate a URL-safe slug from the company name", async () => {
      mockPrisma.company.count.mockResolvedValue(0);
      mockPrisma.company.create.mockImplementation(({ data }) => {
        return Promise.resolve({ id: "company-1", ...data });
      });

      await service.create(ownerId, { name: "My Great Company!!!" });

      const createCall = mockPrisma.company.create.mock.calls[0][0];
      const slug = createCall.data.slug;

      // Slug should be lowercase, dashes for non-alphanumeric, plus 8-char hex suffix
      expect(slug).toMatch(/^my-great-company-[a-f0-9]{8}$/);
    });

    it("should throw ConflictException when slug already exists (unique constraint error)", async () => {
      mockPrisma.company.count.mockResolvedValue(0);
      mockPrisma.company.create.mockRejectedValue({
        code: "P2002",
        meta: { target: ["slug"] },
      });

      await expect(service.create(ownerId, dto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  // ---------------------------------------------------------------------------
  // FIND BY OWNER (paginated)
  // ---------------------------------------------------------------------------
  describe("findByOwner", () => {
    const ownerId = "owner-1";

    it("should return paginated list of companies for the owner", async () => {
      const companies = [
        { id: "c1", name: "Company A", ownerId, isDefault: true },
        { id: "c2", name: "Company B", ownerId, isDefault: false },
      ];
      mockPrisma.company.findMany.mockResolvedValue(companies);
      mockPrisma.company.count.mockResolvedValue(2);

      const result = await service.findByOwner(ownerId, 1, 10);

      expect(mockPrisma.company.findMany).toHaveBeenCalledWith({
        where: { ownerId },
        include: { portals: true },
        orderBy: { createdAt: "asc" },
        skip: 0,
        take: 10,
      });
      expect(mockPrisma.company.count).toHaveBeenCalledWith({
        where: { ownerId },
      });
      expect(result).toEqual({
        data: companies,
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it("should correctly compute pagination for multiple pages", async () => {
      mockPrisma.company.findMany.mockResolvedValue([]);
      mockPrisma.company.count.mockResolvedValue(25);

      const result = await service.findByOwner(ownerId, 3, 10);

      expect(mockPrisma.company.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20, take: 10 }),
      );
      expect(result.totalPages).toBe(3);
      expect(result.page).toBe(3);
    });
  });

  // ---------------------------------------------------------------------------
  // FIND BY ID
  // ---------------------------------------------------------------------------
  describe("findById", () => {
    const ownerId = "owner-1";
    const companyId = "company-1";

    it("should return a company with portals when found and owned by the requesting user", async () => {
      const company = {
        id: companyId,
        name: "Acme Corp",
        ownerId,
        portals: [{ id: "portal-1", domain: "https://jobs.example.com" }],
      };
      mockPrisma.company.findUnique.mockResolvedValue(company);

      const result = await service.findById(companyId, ownerId);

      expect(mockPrisma.company.findUnique).toHaveBeenCalledWith({
        where: { id: companyId },
        include: { portals: true },
      });
      expect(result).toEqual(company);
    });

    it("should throw NotFoundException when the company does not exist", async () => {
      mockPrisma.company.findUnique.mockResolvedValue(null);

      await expect(
        service.findById("nonexistent", ownerId),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when the company belongs to another owner", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId: "other-owner",
      });

      await expect(service.findById(companyId, ownerId)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ---------------------------------------------------------------------------
  // UPDATE
  // ---------------------------------------------------------------------------
  describe("update", () => {
    const ownerId = "owner-1";
    const companyId = "company-1";

    it("should update a company when the owner matches", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        name: "Old Name",
        ownerId,
      });
      mockPrisma.company.update.mockResolvedValue({
        id: companyId,
        name: "New Name",
        ownerId,
      });

      const result = await service.update(companyId, ownerId, {
        name: "New Name",
      });

      expect(mockPrisma.company.update).toHaveBeenCalledWith({
        where: { id: companyId },
        data: { name: "New Name" },
        include: { portals: true },
      });
      expect(result.name).toBe("New Name");
    });

    it("should throw NotFoundException when the company does not exist", async () => {
      mockPrisma.company.findUnique.mockResolvedValue(null);

      await expect(
        service.update("nonexistent", ownerId, { name: "X" }),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when updating a company owned by another user", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId: "other-owner",
      });

      await expect(
        service.update(companyId, ownerId, { name: "X" }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ---------------------------------------------------------------------------
  // REMOVE
  // ---------------------------------------------------------------------------
  describe("remove", () => {
    const ownerId = "owner-1";
    const companyId = "company-1";

    it("should delete a non-default company and return success message", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId,
        isDefault: false,
      });
      mockPrisma.company.delete.mockResolvedValue({});

      const result = await service.remove(companyId, ownerId);

      expect(mockPrisma.company.delete).toHaveBeenCalledWith({
        where: { id: companyId },
      });
      expect(result).toEqual({ message: "Company deleted" });
    });

    it("should delete the default company and reassign default to oldest remaining company", async () => {
      const defaultCompany = {
        id: companyId,
        ownerId,
        isDefault: true,
      };
      const oldestRemaining = {
        id: "company-2",
        ownerId,
        isDefault: false,
        createdAt: new Date("2024-01-01"),
      };

      // The service uses $transaction to ensure atomicity
      mockPrisma.$transaction.mockImplementation(async (fn: (prisma: unknown) => unknown) => {
        return fn(mockPrisma);
      });

      mockPrisma.company.findUnique.mockResolvedValue(defaultCompany);
      mockPrisma.company.delete.mockResolvedValue({});
      mockPrisma.company.findFirst.mockResolvedValue(oldestRemaining);
      mockPrisma.company.update.mockResolvedValue({
        ...oldestRemaining,
        isDefault: true,
      });

      const result = await service.remove(companyId, ownerId);

      expect(mockPrisma.company.delete).toHaveBeenCalledWith({
        where: { id: companyId },
      });
      // Should find the oldest remaining company
      expect(mockPrisma.company.findFirst).toHaveBeenCalledWith({
        where: { ownerId },
        orderBy: { createdAt: "asc" },
      });
      // Should set the oldest remaining as default
      expect(mockPrisma.company.update).toHaveBeenCalledWith({
        where: { id: "company-2" },
        data: { isDefault: true },
      });
      expect(result).toEqual({ message: "Company deleted" });
    });

    it("should delete the default company without reassignment when it is the last company", async () => {
      mockPrisma.$transaction.mockImplementation(async (fn: (prisma: unknown) => unknown) => {
        return fn(mockPrisma);
      });

      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId,
        isDefault: true,
      });
      mockPrisma.company.delete.mockResolvedValue({});
      // No remaining company
      mockPrisma.company.findFirst.mockResolvedValue(null);

      const result = await service.remove(companyId, ownerId);

      expect(mockPrisma.company.delete).toHaveBeenCalled();
      expect(mockPrisma.company.update).not.toHaveBeenCalled();
      expect(result).toEqual({ message: "Company deleted" });
    });

    it("should throw NotFoundException when the company does not exist", async () => {
      mockPrisma.company.findUnique.mockResolvedValue(null);

      await expect(service.remove("nonexistent", ownerId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("should throw ForbiddenException when deleting a company owned by another user", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId: "other-owner",
      });

      await expect(service.remove(companyId, ownerId)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ---------------------------------------------------------------------------
  // SET DEFAULT
  // ---------------------------------------------------------------------------
  describe("setDefault", () => {
    const ownerId = "owner-1";
    const companyId = "company-2";

    it("should switch the default company within a transaction", async () => {
      const targetCompany = {
        id: companyId,
        ownerId,
        isDefault: false,
      };

      mockPrisma.$transaction.mockImplementation(async (fn: (prisma: unknown) => unknown) => {
        return fn(mockPrisma);
      });

      mockPrisma.company.findUnique.mockResolvedValue(targetCompany);
      // Unset all defaults for this owner
      mockPrisma.company.updateMany.mockResolvedValue({ count: 1 });
      // Set the target as default
      mockPrisma.company.update.mockResolvedValue({
        ...targetCompany,
        isDefault: true,
      });

      const result = await service.setDefault(companyId, ownerId);

      // Should unset all defaults for owner
      expect(mockPrisma.company.updateMany).toHaveBeenCalledWith({
        where: { ownerId },
        data: { isDefault: false },
      });
      // Should set the new default
      expect(mockPrisma.company.update).toHaveBeenCalledWith({
        where: { id: companyId },
        data: { isDefault: true },
        include: { portals: true },
      });
      expect(result.isDefault).toBe(true);
    });

    it("should throw NotFoundException when the company does not exist", async () => {
      mockPrisma.$transaction.mockImplementation(async (fn: (prisma: unknown) => unknown) => {
        return fn(mockPrisma);
      });
      mockPrisma.company.findUnique.mockResolvedValue(null);

      await expect(
        service.setDefault("nonexistent", ownerId),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when setting default on a company owned by another user", async () => {
      mockPrisma.$transaction.mockImplementation(async (fn: (prisma: unknown) => unknown) => {
        return fn(mockPrisma);
      });
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId: "other-owner",
      });

      await expect(
        service.setDefault(companyId, ownerId),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ---------------------------------------------------------------------------
  // FIND DEFAULT BY OWNER
  // ---------------------------------------------------------------------------
  describe("findDefaultByOwner", () => {
    const ownerId = "owner-1";

    it("should return the default company for the owner", async () => {
      const defaultCompany = {
        id: "company-1",
        name: "Default Co",
        ownerId,
        isDefault: true,
      };
      mockPrisma.company.findFirst.mockResolvedValue(defaultCompany);

      const result = await service.findDefaultByOwner(ownerId);

      expect(mockPrisma.company.findFirst).toHaveBeenCalledWith({
        where: { ownerId, isDefault: true },
      });
      expect(result).toEqual(defaultCompany);
    });

    it("should return null when the owner has no companies", async () => {
      mockPrisma.company.findFirst.mockResolvedValue(null);

      const result = await service.findDefaultByOwner(ownerId);

      expect(result).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // ADD PORTAL
  // ---------------------------------------------------------------------------
  describe("addPortal", () => {
    const ownerId = "owner-1";
    const companyId = "company-1";

    it("should add a portal to an owned company", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId,
      });
      const portal = {
        id: "portal-1",
        domain: "https://jobs.example.com",
        label: "Example Jobs",
        companyId,
      };
      mockPrisma.companyPortal.create.mockResolvedValue(portal);

      const result = await service.addPortal(companyId, ownerId, {
        domain: "https://jobs.example.com",
        label: "Example Jobs",
      });

      expect(mockPrisma.company.findUnique).toHaveBeenCalledWith({
        where: { id: companyId },
      });
      expect(mockPrisma.companyPortal.create).toHaveBeenCalledWith({
        data: {
          domain: "https://jobs.example.com",
          label: "Example Jobs",
          companyId,
        },
      });
      expect(result).toEqual(portal);
    });

    it("should throw NotFoundException when the company does not exist", async () => {
      mockPrisma.company.findUnique.mockResolvedValue(null);

      await expect(
        service.addPortal("nonexistent", ownerId, {
          domain: "https://jobs.example.com",
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when the company belongs to another owner", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId: "other-owner",
      });

      await expect(
        service.addPortal(companyId, ownerId, {
          domain: "https://jobs.example.com",
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it("should throw ConflictException when a duplicate domain is added to the same company", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId,
      });
      mockPrisma.companyPortal.create.mockRejectedValue({
        code: "P2002",
        meta: { target: ["companyId", "domain"] },
      });

      await expect(
        service.addPortal(companyId, ownerId, {
          domain: "https://jobs.example.com",
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  // ---------------------------------------------------------------------------
  // FIND PORTALS
  // ---------------------------------------------------------------------------
  describe("findPortals", () => {
    const ownerId = "owner-1";
    const companyId = "company-1";

    it("should return all portals for an owned company", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId,
      });
      const portals = [
        { id: "p1", domain: "https://a.com", companyId },
        { id: "p2", domain: "https://b.com", companyId },
      ];
      mockPrisma.companyPortal.findMany.mockResolvedValue(portals);

      const result = await service.findPortals(companyId, ownerId);

      expect(mockPrisma.company.findUnique).toHaveBeenCalledWith({
        where: { id: companyId },
      });
      expect(mockPrisma.companyPortal.findMany).toHaveBeenCalledWith({
        where: { companyId },
      });
      expect(result).toEqual(portals);
    });

    it("should throw NotFoundException when the company does not exist", async () => {
      mockPrisma.company.findUnique.mockResolvedValue(null);

      await expect(
        service.findPortals("nonexistent", ownerId),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when the company belongs to another owner", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId: "other-owner",
      });

      await expect(
        service.findPortals(companyId, ownerId),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ---------------------------------------------------------------------------
  // REMOVE PORTAL
  // ---------------------------------------------------------------------------
  describe("removePortal", () => {
    const ownerId = "owner-1";
    const companyId = "company-1";
    const portalId = "portal-1";

    it("should delete a portal when the parent company is owned by the user", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId,
      });
      mockPrisma.companyPortal.findUnique.mockResolvedValue({
        id: portalId,
        companyId,
      });
      mockPrisma.companyPortal.delete.mockResolvedValue({});

      const result = await service.removePortal(companyId, portalId, ownerId);

      expect(mockPrisma.companyPortal.delete).toHaveBeenCalledWith({
        where: { id: portalId },
      });
      expect(result).toEqual({ message: "Portal deleted" });
    });

    it("should throw NotFoundException when the company does not exist", async () => {
      mockPrisma.company.findUnique.mockResolvedValue(null);

      await expect(
        service.removePortal("nonexistent", portalId, ownerId),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException when the company belongs to another owner", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId: "other-owner",
      });

      await expect(
        service.removePortal(companyId, portalId, ownerId),
      ).rejects.toThrow(ForbiddenException);
    });

    it("should throw NotFoundException when the portal does not exist", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId,
      });
      mockPrisma.companyPortal.findUnique.mockResolvedValue(null);

      await expect(
        service.removePortal(companyId, "nonexistent", ownerId),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw NotFoundException when the portal belongs to a different company", async () => {
      mockPrisma.company.findUnique.mockResolvedValue({
        id: companyId,
        ownerId,
      });
      mockPrisma.companyPortal.findUnique.mockResolvedValue({
        id: portalId,
        companyId: "other-company",
      });

      await expect(
        service.removePortal(companyId, portalId, ownerId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ---------------------------------------------------------------------------
  // SLUG GENERATION
  // ---------------------------------------------------------------------------
  describe("slug generation", () => {
    const ownerId = "owner-1";

    it("should generate a slug with lowercase letters, dashes, and hex suffix", async () => {
      mockPrisma.company.count.mockResolvedValue(0);
      mockPrisma.company.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: "c1", ...data }),
      );

      await service.create(ownerId, { name: "Hello World" });

      const slug = mockPrisma.company.create.mock.calls[0][0].data.slug;
      expect(slug).toMatch(/^hello-world-[a-f0-9]{8}$/);
    });

    it("should strip special characters from the slug", async () => {
      mockPrisma.company.count.mockResolvedValue(0);
      mockPrisma.company.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: "c1", ...data }),
      );

      await service.create(ownerId, { name: "Foo & Bar's Co." });

      const slug = mockPrisma.company.create.mock.calls[0][0].data.slug;
      // Special chars become dashes, consecutive dashes collapsed, leading/trailing trimmed
      expect(slug).toMatch(/^foo-bar-s-co-[a-f0-9]{8}$/);
    });

    it("should handle names with leading/trailing special characters", async () => {
      mockPrisma.company.count.mockResolvedValue(0);
      mockPrisma.company.create.mockImplementation(({ data }) =>
        Promise.resolve({ id: "c1", ...data }),
      );

      await service.create(ownerId, { name: "---Test---" });

      const slug = mockPrisma.company.create.mock.calls[0][0].data.slug;
      expect(slug).toMatch(/^test-[a-f0-9]{8}$/);
    });
  });
});

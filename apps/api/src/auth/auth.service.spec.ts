import { Test, TestingModule } from "@nestjs/testing";
import { ConflictException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { AuthService } from "./auth.service";
import { PrismaService } from "../prisma/prisma.service";

jest.mock("bcryptjs");

function createMockPrismaService() {
  return {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };
}

function createMockJwtService() {
  return {
    sign: jest.fn().mockReturnValue("mock-jwt-token"),
  };
}

const mockUser = {
  id: "user-1",
  email: "test@example.com",
  passwordHash: "hashed-password",
  firstName: "John",
  lastName: "Doe",
  role: "EMPLOYER",
  company: "Acme Corp",
  bio: null,
  resumeUrl: null,
  location: null,
  createdAt: new Date("2024-01-01"),
  updatedAt: new Date("2024-01-01"),
};

describe("AuthService", () => {
  let service: AuthService;
  let mockPrisma: ReturnType<typeof createMockPrismaService>;
  let mockJwt: ReturnType<typeof createMockJwtService>;

  beforeEach(async () => {
    mockPrisma = createMockPrismaService();
    mockJwt = createMockJwtService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ---------------------------------------------------------------------------
  // REGISTER
  // ---------------------------------------------------------------------------
  describe("register", () => {
    const registerDto = {
      email: "test@example.com",
      password: "password123",
      firstName: "John",
      lastName: "Doe",
      role: "EMPLOYER" as const,
      company: "Acme Corp",
    };

    it("should register a new user and return accessToken and sanitized user", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-password");
      mockPrisma.user.create.mockResolvedValue(mockUser);

      const result = await service.register(registerDto);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: "test@example.com" },
      });
      expect(bcrypt.hash).toHaveBeenCalledWith("password123", 10);
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: {
          email: "test@example.com",
          passwordHash: "hashed-password",
          firstName: "John",
          lastName: "Doe",
          role: "EMPLOYER",
          company: "Acme Corp",
        },
      });
      expect(result.accessToken).toBe("mock-jwt-token");
      expect(result.user).not.toHaveProperty("passwordHash");
      expect(result.user.email).toBe("test@example.com");
    });

    it("should throw ConflictException when email is already registered", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });

    it("should generate a JWT token with user id and email", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-password");
      mockPrisma.user.create.mockResolvedValue(mockUser);

      await service.register(registerDto);

      expect(mockJwt.sign).toHaveBeenCalledWith({
        sub: "user-1",
        email: "test@example.com",
      });
    });
  });

  // ---------------------------------------------------------------------------
  // LOGIN
  // ---------------------------------------------------------------------------
  describe("login", () => {
    const loginDto = {
      email: "test@example.com",
      password: "password123",
    };

    it("should login and return accessToken and sanitized user", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login(loginDto);

      expect(result.accessToken).toBe("mock-jwt-token");
      expect(result.user).not.toHaveProperty("passwordHash");
      expect(result.user.email).toBe("test@example.com");
    });

    it("should throw UnauthorizedException when user is not found", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it("should throw UnauthorizedException when password is invalid", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it("should compare the provided password against the stored hash", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      await service.login(loginDto);

      expect(bcrypt.compare).toHaveBeenCalledWith(
        "password123",
        "hashed-password",
      );
    });
  });

  // ---------------------------------------------------------------------------
  // GET PROFILE
  // ---------------------------------------------------------------------------
  describe("getProfile", () => {
    it("should return sanitized user when found", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.getProfile("user-1");

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: "user-1" },
      });
      expect(result).not.toHaveProperty("passwordHash");
      expect(result.id).toBe("user-1");
      expect(result.firstName).toBe("John");
    });

    it("should throw UnauthorizedException when user is not found", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getProfile("nonexistent")).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  // ---------------------------------------------------------------------------
  // SANITIZE USER
  // ---------------------------------------------------------------------------
  describe("sanitizeUser", () => {
    it("should strip passwordHash from the returned user object", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-password");
      mockPrisma.user.create.mockResolvedValue(mockUser);

      const result = await service.register({
        email: "a@b.com",
        password: "123456",
        firstName: "A",
        lastName: "B",
        role: "CANDIDATE",
      });

      expect(result.user).not.toHaveProperty("passwordHash");
      expect(result.user).toHaveProperty("id");
      expect(result.user).toHaveProperty("email");
      expect(result.user).toHaveProperty("firstName");
      expect(result.user).toHaveProperty("role");
    });
  });
});

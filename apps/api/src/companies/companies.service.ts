import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import * as crypto from "crypto";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CompaniesService {
  constructor(private prisma: PrismaService) {}

  async create(ownerId: string, dto: { name: string; description?: string; logoUrl?: string; website?: string; location?: string }) {
    const slug = this.generateSlug(dto.name);
    const existingCount = await this.prisma.company.count({ where: { ownerId } });
    const isDefault = existingCount === 0;

    try {
      return await this.prisma.company.create({
        data: {
          ...dto,
          slug,
          isDefault,
          ownerId,
        },
        include: { portals: true },
      });
    } catch (error: any) {
      if (error?.code === "P2002") {
        throw new ConflictException("A company with this slug already exists");
      }
      throw error;
    }
  }

  async findByOwner(ownerId: string, page: number, limit: number) {
    const [data, total] = await Promise.all([
      this.prisma.company.findMany({
        where: { ownerId },
        include: { portals: true },
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.company.count({ where: { ownerId } }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string, ownerId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: { portals: true },
    });

    if (!company) {
      throw new NotFoundException("Company not found");
    }
    if (company.ownerId !== ownerId) {
      throw new ForbiddenException("You can only access your own companies");
    }

    return company;
  }

  async update(id: string, ownerId: string, dto: { name?: string; description?: string; logoUrl?: string; website?: string; location?: string }) {
    const company = await this.prisma.company.findUnique({ where: { id } });

    if (!company) {
      throw new NotFoundException("Company not found");
    }
    if (company.ownerId !== ownerId) {
      throw new ForbiddenException("You can only update your own companies");
    }

    return this.prisma.company.update({
      where: { id },
      data: dto,
      include: { portals: true },
    });
  }

  async remove(id: string, ownerId: string) {
    const company = await this.prisma.company.findUnique({ where: { id } });

    if (!company) {
      throw new NotFoundException("Company not found");
    }
    if (company.ownerId !== ownerId) {
      throw new ForbiddenException("You can only delete your own companies");
    }

    if (company.isDefault) {
      await this.prisma.$transaction(async (tx) => {
        await tx.company.delete({ where: { id } });

        const oldest = await tx.company.findFirst({
          where: { ownerId },
          orderBy: { createdAt: "asc" },
        });

        if (oldest) {
          await tx.company.update({
            where: { id: oldest.id },
            data: { isDefault: true },
          });
        }
      });
    } else {
      await this.prisma.company.delete({ where: { id } });
    }

    return { message: "Company deleted" };
  }

  async setDefault(id: string, ownerId: string) {
    return this.prisma.$transaction(async (tx) => {
      const company = await tx.company.findUnique({ where: { id } });

      if (!company) {
        throw new NotFoundException("Company not found");
      }
      if (company.ownerId !== ownerId) {
        throw new ForbiddenException("You can only modify your own companies");
      }

      await tx.company.updateMany({
        where: { ownerId },
        data: { isDefault: false },
      });

      return tx.company.update({
        where: { id },
        data: { isDefault: true },
        include: { portals: true },
      });
    });
  }

  async addPortal(companyId: string, ownerId: string, dto: { domain: string; label?: string }) {
    await this.verifyOwnership(companyId, ownerId);

    try {
      return await this.prisma.companyPortal.create({
        data: {
          domain: dto.domain,
          label: dto.label,
          companyId,
        },
      });
    } catch (error: any) {
      if (error?.code === "P2002") {
        throw new ConflictException("This domain is already configured for this company");
      }
      throw error;
    }
  }

  async findPortals(companyId: string, ownerId: string) {
    await this.verifyOwnership(companyId, ownerId);

    return this.prisma.companyPortal.findMany({
      where: { companyId },
    });
  }

  async removePortal(companyId: string, portalId: string, ownerId: string) {
    await this.verifyOwnership(companyId, ownerId);

    const portal = await this.prisma.companyPortal.findUnique({
      where: { id: portalId },
    });

    if (!portal || portal.companyId !== companyId) {
      throw new NotFoundException("Portal not found");
    }

    await this.prisma.companyPortal.delete({ where: { id: portalId } });
    return { message: "Portal deleted" };
  }

  async findDefaultByOwner(ownerId: string) {
    return this.prisma.company.findFirst({
      where: { ownerId, isDefault: true },
    });
  }

  private async verifyOwnership(companyId: string, ownerId: string) {
    const company = await this.prisma.company.findUnique({ where: { id: companyId } });

    if (!company) {
      throw new NotFoundException("Company not found");
    }
    if (company.ownerId !== ownerId) {
      throw new ForbiddenException("You can only access your own companies");
    }

    return company;
  }

  private generateSlug(name: string): string {
    const base = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const suffix = crypto.randomBytes(4).toString("hex");
    return `${base}-${suffix}`;
  }
}

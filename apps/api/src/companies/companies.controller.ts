import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import { CompaniesService } from "./companies.service";
import { CreateCompanyDto } from "./dto/create-company.dto";
import { UpdateCompanyDto } from "./dto/update-company.dto";
import { CreatePortalDto } from "./dto/create-portal.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";

@Controller("companies")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("EMPLOYER")
export class CompaniesController {
  constructor(private companiesService: CompaniesService) {}

  @Post()
  create(@CurrentUser("id") userId: string, @Body() dto: CreateCompanyDto) {
    return this.companiesService.create(userId, dto);
  }

  @Get("my")
  findMy(
    @CurrentUser("id") userId: string,
    @Query("page") page = 1,
    @Query("limit") limit = 10,
  ) {
    return this.companiesService.findByOwner(userId, +page, +limit);
  }

  @Get(":id")
  findById(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.companiesService.findById(id, userId);
  }

  @Put(":id")
  update(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
    @Body() dto: UpdateCompanyDto,
  ) {
    return this.companiesService.update(id, userId, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.companiesService.remove(id, userId);
  }

  @Patch(":id/default")
  setDefault(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.companiesService.setDefault(id, userId);
  }

  // ---- Portal endpoints ----

  @Post(":id/portals")
  addPortal(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
    @Body() dto: CreatePortalDto,
  ) {
    return this.companiesService.addPortal(id, userId, dto);
  }

  @Get(":id/portals")
  findPortals(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.companiesService.findPortals(id, userId);
  }

  @Delete(":id/portals/:portalId")
  removePortal(
    @Param("id") id: string,
    @Param("portalId") portalId: string,
    @CurrentUser("id") userId: string,
  ) {
    return this.companiesService.removePortal(id, portalId, userId);
  }
}

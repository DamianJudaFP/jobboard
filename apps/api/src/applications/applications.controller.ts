import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";
import { ApplicationsService } from "./applications.service";
import { CreateApplicationDto } from "./dto/create-application.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";

@Controller("applications")
@UseGuards(JwtAuthGuard)
export class ApplicationsController {
  constructor(private applicationsService: ApplicationsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles("CANDIDATE")
  create(
    @CurrentUser("id") userId: string,
    @Body() dto: CreateApplicationDto,
  ) {
    return this.applicationsService.create(userId, dto);
  }

  @Get("my")
  @UseGuards(RolesGuard)
  @Roles("CANDIDATE")
  findMyApplications(@CurrentUser("id") userId: string) {
    return this.applicationsService.findMyApplications(userId);
  }

  @Get("job/:jobId")
  @UseGuards(RolesGuard)
  @Roles("EMPLOYER")
  findByJob(
    @Param("jobId") jobId: string,
    @CurrentUser("id") userId: string,
  ) {
    return this.applicationsService.findByJob(jobId, userId);
  }

  @Patch(":id/status")
  @UseGuards(RolesGuard)
  @Roles("EMPLOYER")
  updateStatus(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.applicationsService.updateStatus(id, userId, dto);
  }
}

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import { JobsService } from "./jobs.service";
import { CreateJobDto } from "./dto/create-job.dto";
import { UpdateJobDto } from "./dto/update-job.dto";
import { JobFiltersDto } from "./dto/job-filters.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";

@Controller("jobs")
export class JobsController {
  constructor(private jobsService: JobsService) {}

  @Get()
  findPublished(@Query() filters: JobFiltersDto) {
    return this.jobsService.findPublished(filters);
  }

  @Get("my/listings")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("EMPLOYER")
  findMyListings(@CurrentUser("id") userId: string) {
    return this.jobsService.findMyListings(userId);
  }

  @Get(":slug")
  findBySlug(@Param("slug") slug: string) {
    return this.jobsService.findBySlug(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("EMPLOYER")
  create(@CurrentUser("id") userId: string, @Body() dto: CreateJobDto) {
    return this.jobsService.create(userId, dto);
  }

  @Put(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("EMPLOYER")
  update(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
    @Body() dto: UpdateJobDto,
  ) {
    return this.jobsService.update(id, userId, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("EMPLOYER")
  remove(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.jobsService.remove(id, userId);
  }
}

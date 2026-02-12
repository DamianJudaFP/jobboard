import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { JobsModule } from "./jobs/jobs.module";
import { ApplicationsModule } from "./applications/applications.module";
import { CompaniesModule } from "./companies/companies.module";

@Module({
  imports: [PrismaModule, AuthModule, JobsModule, ApplicationsModule, CompaniesModule],
})
export class AppModule {}

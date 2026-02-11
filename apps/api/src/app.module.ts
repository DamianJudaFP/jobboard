import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { JobsModule } from "./jobs/jobs.module";
import { ApplicationsModule } from "./applications/applications.module";

@Module({
  imports: [PrismaModule, AuthModule, JobsModule, ApplicationsModule],
})
export class AppModule {}

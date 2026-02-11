import { IsEnum, IsOptional, IsString } from "class-validator";

export class UpdateStatusDto {
  @IsEnum([
    "PENDING",
    "REVIEWING",
    "SHORTLISTED",
    "INTERVIEW",
    "OFFERED",
    "REJECTED",
    "WITHDRAWN",
  ])
  status: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

import { IsOptional, IsString, IsEnum, IsInt, Min, Max } from "class-validator";
import { Type } from "class-transformer";

export class JobFiltersDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(["FULL_TIME", "PART_TIME", "CONTRACT", "FREELANCE", "INTERNSHIP"])
  type?: string;

  @IsOptional()
  @IsEnum(["ENTRY", "MID", "SENIOR", "LEAD", "EXECUTIVE"])
  experienceLevel?: string;

  @IsOptional()
  @IsEnum(["ONSITE", "REMOTE", "HYBRID"])
  workMode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 10;
}

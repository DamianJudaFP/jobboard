import { IsString, IsOptional, IsUrl } from "class-validator";

export class CreatePortalDto {
  @IsUrl()
  domain: string;

  @IsOptional()
  @IsString()
  label?: string;
}

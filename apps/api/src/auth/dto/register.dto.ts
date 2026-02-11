import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsEnum(["EMPLOYER", "CANDIDATE"])
  role: "EMPLOYER" | "CANDIDATE";

  @IsOptional()
  @IsString()
  company?: string;
}

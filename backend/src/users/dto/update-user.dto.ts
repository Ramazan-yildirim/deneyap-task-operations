import { IsBoolean, IsEnum, IsOptional, IsString, MinLength } from "class-validator";
import { Role } from "@deneyap/shared-types";

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  fullName?: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  @IsString()
  provinceId?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  /** Belirtilirse şifre sıfırlanır (Merkez Operasyon Ekibi tarafından). */
  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;
}

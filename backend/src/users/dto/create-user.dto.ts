import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
  ValidateIf,
} from "class-validator";
import { Role } from "@deneyap/shared-types";
import { NormalizeEmail } from "../../common/transforms/normalize-email.transform";

export class CreateUserDto {
  @IsString()
  @MinLength(2, { message: "Ad soyad en az 2 karakter olmalı." })
  fullName!: string;

  @NormalizeEmail()
  @IsEmail({}, { message: "Geçerli bir e-posta adresi girin." })
  email!: string;

  @IsString()
  @MinLength(8, { message: "Şifre en az 8 karakter olmalı." })
  password!: string;

  @IsEnum(Role, { message: "Geçersiz rol." })
  role!: Role;

  /** İL_SORUMLUSU rolü için zorunludur — servis katmanında ayrıca doğrulanır. */
  @ValidateIf((dto: CreateUserDto) => dto.role === Role.IL_SORUMLUSU)
  @IsString()
  @IsOptional()
  provinceId?: string;
}

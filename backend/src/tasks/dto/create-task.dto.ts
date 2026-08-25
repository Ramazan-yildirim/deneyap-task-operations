import { IsDateString, IsEnum, IsOptional, IsString, MinLength } from "class-validator";
import { Priority } from "@deneyap/shared-types";

export class CreateTaskDto {
  @IsString()
  @MinLength(3, { message: "Görev başlığı en az 3 karakter olmalı." })
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  provinceId!: string;

  @IsString()
  assigneeId!: string;

  @IsString()
  termId!: string;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsDateString()
  dueDate!: string;

  @IsOptional()
  @IsString()
  featureId?: string;

  @IsOptional()
  @IsString()
  parentId?: string;
}

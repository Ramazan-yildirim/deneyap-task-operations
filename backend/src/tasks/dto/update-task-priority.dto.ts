import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Priority } from "@deneyap/shared-types";

export class UpdateTaskPriorityDto {
  @IsNotEmpty()
  @IsEnum(Priority)
  priority: Priority;

  @IsOptional()
  @IsString()
  note?: string;
}

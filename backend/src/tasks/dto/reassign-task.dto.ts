import { IsOptional, IsString } from "class-validator";

export class ReassignTaskDto {
  @IsString()
  assigneeId!: string;

  @IsOptional()
  @IsString()
  provinceId?: string;
}

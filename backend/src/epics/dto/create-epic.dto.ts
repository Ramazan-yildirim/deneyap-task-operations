import { IsString, IsOptional, MinLength } from 'class-validator';

export class CreateEpicDto {
  @IsString()
  @MinLength(3)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  demandId!: string;
}

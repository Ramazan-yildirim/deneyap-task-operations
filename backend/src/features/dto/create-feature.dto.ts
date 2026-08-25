import { IsString, IsOptional, MinLength } from 'class-validator';

export class CreateFeatureDto {
  @IsString()
  @MinLength(3)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  epicId!: string;
}

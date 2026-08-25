import { IsString, IsOptional, MinLength, IsEnum } from 'class-validator';
import { Status } from '@deneyap/shared-types';

export class UpdateFeatureDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsString()
  epicId?: string;
}

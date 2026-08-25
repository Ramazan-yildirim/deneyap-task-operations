import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ArrayMinSize,
} from 'class-validator';
import { Priority } from '@deneyap/shared-types';

export class BulkCreateTaskDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'En az bir il seçilmelidir.' })
  @IsUUID('4', { each: true, message: 'Geçersiz il ID\'si.' })
  provinceIds: string[];

  @IsNotEmpty({ message: 'Görev başlığı boş olamaz.' })
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsUUID('4')
  termId: string;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsUUID('4')
  featureId?: string;
}

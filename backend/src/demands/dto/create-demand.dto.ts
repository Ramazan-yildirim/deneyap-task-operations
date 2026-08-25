import { IsString, IsOptional, MinLength } from 'class-validator';

export class CreateDemandDto {
  @IsString()
  @MinLength(3)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

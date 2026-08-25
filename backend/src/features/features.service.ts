import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFeatureDto } from './dto/create-feature.dto';
import { UpdateFeatureDto } from './dto/update-feature.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { FeatureDto } from '@deneyap/shared-types';
import { toUserSummaryDto } from '../users/users.mapper';
import { Prisma } from '@prisma/client';

export const FEATURE_INCLUDE = {
  creator: { include: { province: true } },
} satisfies Prisma.FeatureInclude;

type FeatureWithRelations = Prisma.FeatureGetPayload<{ include: typeof FEATURE_INCLUDE }>;

export function mapFeatureToDto(feature: FeatureWithRelations): FeatureDto {
  return {
    id: feature.id,
    title: feature.title,
    description: feature.description,
    status: feature.status as FeatureDto["status"],
    epicId: feature.epicId,
    creator: toUserSummaryDto(feature.creator),
    createdAt: feature.createdAt.toISOString(),
    updatedAt: feature.updatedAt.toISOString(),
  };
}

@Injectable()
export class FeaturesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateFeatureDto, user: AuthUser): Promise<FeatureDto> {
    const feature = await this.prisma.feature.create({
      data: {
        title: dto.title,
        description: dto.description,
        epicId: dto.epicId,
        creatorId: user.id,
      },
      include: FEATURE_INCLUDE,
    });
    return mapFeatureToDto(feature);
  }

  async findAll(epicId?: string): Promise<FeatureDto[]> {
    const where = epicId ? { epicId } : {};
    const features = await this.prisma.feature.findMany({
      where,
      include: FEATURE_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return features.map(mapFeatureToDto);
  }

  async findOne(id: string): Promise<FeatureDto> {
    const feature = await this.prisma.feature.findUnique({
      where: { id },
      include: FEATURE_INCLUDE,
    });
    if (!feature) throw new NotFoundException('Feature bulunamadı.');
    return mapFeatureToDto(feature);
  }

  async update(id: string, dto: UpdateFeatureDto): Promise<FeatureDto> {
    const existing = await this.findOne(id);
    const feature = await this.prisma.feature.update({
      where: { id: existing.id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        epicId: dto.epicId,
      },
      include: FEATURE_INCLUDE,
    });
    return mapFeatureToDto(feature);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.feature.delete({ where: { id } });
  }
}

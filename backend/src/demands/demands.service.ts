import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDemandDto } from './dto/create-demand.dto';
import { UpdateDemandDto } from './dto/update-demand.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { DemandDto } from '@deneyap/shared-types';
import { toUserSummaryDto } from '../users/users.mapper';
import { Prisma } from '@prisma/client';

export const DEMAND_INCLUDE = {
  creator: { include: { province: true } },
} satisfies Prisma.DemandInclude;

type DemandWithRelations = Prisma.DemandGetPayload<{ include: typeof DEMAND_INCLUDE }>;

export function mapDemandToDto(demand: DemandWithRelations): DemandDto {
  return {
    id: demand.id,
    title: demand.title,
    description: demand.description,
    status: demand.status as DemandDto["status"],
    creator: toUserSummaryDto(demand.creator),
    createdAt: demand.createdAt.toISOString(),
    updatedAt: demand.updatedAt.toISOString(),
  };
}

@Injectable()
export class DemandsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDemandDto, user: AuthUser): Promise<DemandDto> {
    const demand = await this.prisma.demand.create({
      data: {
        title: dto.title,
        description: dto.description,
        creatorId: user.id,
      },
      include: DEMAND_INCLUDE,
    });
    return mapDemandToDto(demand);
  }

  async findAll(): Promise<DemandDto[]> {
    const demands = await this.prisma.demand.findMany({
      include: DEMAND_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return demands.map(mapDemandToDto);
  }

  async findOne(id: string): Promise<DemandDto> {
    const demand = await this.prisma.demand.findUnique({
      where: { id },
      include: DEMAND_INCLUDE,
    });
    if (!demand) throw new NotFoundException('Talep bulunamadı.');
    return mapDemandToDto(demand);
  }

  async update(id: string, dto: UpdateDemandDto): Promise<DemandDto> {
    const existing = await this.findOne(id);
    const demand = await this.prisma.demand.update({
      where: { id: existing.id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
      },
      include: DEMAND_INCLUDE,
    });
    return mapDemandToDto(demand);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.demand.delete({ where: { id } });
  }
}

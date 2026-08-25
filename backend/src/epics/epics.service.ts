import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEpicDto } from './dto/create-epic.dto';
import { UpdateEpicDto } from './dto/update-epic.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { EpicDto } from '@deneyap/shared-types';
import { toUserSummaryDto } from '../users/users.mapper';
import { Prisma } from '@prisma/client';

export const EPIC_INCLUDE = {
  creator: { include: { province: true } },
} satisfies Prisma.EpicInclude;

type EpicWithRelations = Prisma.EpicGetPayload<{ include: typeof EPIC_INCLUDE }>;

export function mapEpicToDto(epic: EpicWithRelations): EpicDto {
  return {
    id: epic.id,
    title: epic.title,
    description: epic.description,
    status: epic.status as EpicDto["status"],
    demandId: epic.demandId,
    creator: toUserSummaryDto(epic.creator),
    createdAt: epic.createdAt.toISOString(),
    updatedAt: epic.updatedAt.toISOString(),
  };
}

@Injectable()
export class EpicsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEpicDto, user: AuthUser): Promise<EpicDto> {
    const epic = await this.prisma.epic.create({
      data: {
        title: dto.title,
        description: dto.description,
        demandId: dto.demandId,
        creatorId: user.id,
      },
      include: EPIC_INCLUDE,
    });
    return mapEpicToDto(epic);
  }

  async findAll(demandId?: string): Promise<EpicDto[]> {
    const where = demandId ? { demandId } : {};
    const epics = await this.prisma.epic.findMany({
      where,
      include: EPIC_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return epics.map(mapEpicToDto);
  }

  async findOne(id: string): Promise<EpicDto> {
    const epic = await this.prisma.epic.findUnique({
      where: { id },
      include: EPIC_INCLUDE,
    });
    if (!epic) throw new NotFoundException('Epic bulunamadı.');
    return mapEpicToDto(epic);
  }

  async update(id: string, dto: UpdateEpicDto): Promise<EpicDto> {
    const existing = await this.findOne(id);
    const epic = await this.prisma.epic.update({
      where: { id: existing.id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
      },
      include: EPIC_INCLUDE,
    });
    return mapEpicToDto(epic);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.epic.delete({ where: { id } });
  }
}

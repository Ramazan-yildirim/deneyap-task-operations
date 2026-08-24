import { Injectable, NotFoundException } from "@nestjs/common";
import { Term } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTermDto } from "./dto/create-term.dto";
import { UpdateTermDto } from "./dto/update-term.dto";

@Injectable()
export class TermsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Term[]> {
    return this.prisma.term.findMany({ orderBy: { startDate: "desc" } });
  }

  async create(dto: CreateTermDto): Promise<Term> {
    return this.prisma.$transaction(async (tx) => {
      if (dto.isActive) {
        await tx.term.updateMany({ data: { isActive: false } });
      }
      return tx.term.create({
        data: {
          name: dto.name,
          startDate: new Date(dto.startDate),
          endDate: new Date(dto.endDate),
          isActive: dto.isActive ?? false,
        },
      });
    });
  }

  async update(id: string, dto: UpdateTermDto): Promise<Term> {
    const existing = await this.prisma.term.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Dönem bulunamadı.");
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.isActive) {
        await tx.term.updateMany({
          where: { id: { not: id } },
          data: { isActive: false },
        });
      }
      return tx.term.update({
        where: { id },
        data: {
          name: dto.name,
          startDate: dto.startDate ? new Date(dto.startDate) : undefined,
          endDate: dto.endDate ? new Date(dto.endDate) : undefined,
          isActive: dto.isActive,
        },
      });
    });
  }
}

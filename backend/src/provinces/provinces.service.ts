import { Injectable } from "@nestjs/common";
import { ProvinceDto } from "@deneyap/shared-types";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ProvincesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<ProvinceDto[]> {
    return this.prisma.province.findMany({ orderBy: { code: "asc" } });
  }
}

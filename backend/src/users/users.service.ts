import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { Prisma, Role as PrismaRole } from "@prisma/client";
import { Role, UserSummaryDto } from "@deneyap/shared-types";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { toUserSummaryDto } from "./users.mapper";

const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto): Promise<UserSummaryDto> {
    if (dto.role === Role.IL_SORUMLUSU && !dto.provinceId) {
      throw new BadRequestException(
        "İl Sorumlusu rolü için il seçimi zorunludur.",
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);

    try {
      const user = await this.prisma.user.create({
        data: {
          fullName: dto.fullName,
          email: dto.email.trim().toLowerCase(),
          passwordHash,
          role: dto.role as PrismaRole,
          provinceId: dto.role === Role.IL_SORUMLUSU ? dto.provinceId : null,
        },
        include: { province: true },
      });
      return toUserSummaryDto(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("Bu e-posta adresi zaten kayıtlı.");
      }
      throw error;
    }
  }

  async findAll(filters: {
    role?: Role;
    provinceId?: string;
  }): Promise<UserSummaryDto[]> {
    const users = await this.prisma.user.findMany({
      where: {
        role: filters.role as PrismaRole | undefined,
        provinceId: filters.provinceId,
      },
      include: { province: true },
      orderBy: { fullName: "asc" },
    });
    return users.map(toUserSummaryDto);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserSummaryDto> {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Kullanıcı bulunamadı.");
    }

    const nextRole = dto.role ?? (existing.role as Role);
    const nextProvinceId =
      dto.provinceId !== undefined ? dto.provinceId : existing.provinceId;

    if (nextRole === Role.IL_SORUMLUSU && !nextProvinceId) {
      throw new BadRequestException(
        "İl Sorumlusu rolü için il seçimi zorunludur.",
      );
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        fullName: dto.fullName,
        role: dto.role as PrismaRole | undefined,
        provinceId: nextRole === Role.IL_SORUMLUSU ? nextProvinceId : null,
        isActive: dto.isActive,
        passwordHash: dto.password
          ? await bcrypt.hash(dto.password, SALT_ROUNDS)
          : undefined,
      },
      include: { province: true },
    });

    return toUserSummaryDto(user);
  }
}

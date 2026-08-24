import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { SessionUserDto } from "@deneyap/shared-types";
import { PrismaService } from "../prisma/prisma.service";
import { toUserSummaryDto } from "../users/users.mapper";
import { JwtPayload } from "../common/interfaces/auth-user.interface";

export interface LoginResult {
  user: SessionUserDto;
  accessToken: string;
  /** Saniye cinsinden token ömrü. */
  expiresIn: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(email: string, password: string): Promise<LoginResult> {
    // E-posta karşılaştırması büyük/küçük harfe duyarsız olmalı — tarayıcı otomatik
    // büyük harfle başlatma veya kopyala-yapıştırdan gelen boşluklar giriş başarısızlığına
    // yol açmasın.
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { province: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("E-posta veya şifre hatalı.");
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException("E-posta veya şifre hatalı.");
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role as JwtPayload["role"],
      provinceId: user.provinceId,
    };

    const expiresIn =
      Number(this.configService.get<string>("JWT_EXPIRES_IN")) || 8 * 60 * 60;

    const accessToken = this.jwtService.sign(payload, { expiresIn });

    return {
      user: toUserSummaryDto(user),
      accessToken,
      expiresIn,
    };
  }

  async me(userId: string): Promise<SessionUserDto> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { province: true },
    });
    return toUserSummaryDto(user);
  }
}

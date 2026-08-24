import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../prisma/prisma.service";
import { AuthUser, JwtPayload } from "../common/interfaces/auth-user.interface";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>("JWT_SECRET"),
    });
  }

  /**
   * Her istekte DB'den taze kullanıcı bilgisi çekilir; bu sayede rol/il değişikliği veya
   * hesap pasifleştirme, 8 saatlik token ömrü dolmadan da anında etkili olur.
   */
  async validate(payload: JwtPayload): Promise<AuthUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("Hesap bulunamadı veya pasif.");
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role as AuthUser["role"],
      provinceId: user.provinceId,
    };
  }
}

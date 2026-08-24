import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

/**
 * Prisma 7, doğrudan bağlantı için bir "driver adapter" gerektirir (artık şema içindeki
 * `url` alanı desteklenmiyor) — burada `pg` tabanlı adapter kullanılır.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(configService: ConfigService) {
    super({
      adapter: new PrismaPg({
        connectionString: configService.get<string>("DATABASE_URL"),
      }),
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log("Veritabanı bağlantısı kuruldu.");
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}

import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { BullModule } from "@nestjs/bullmq";
import { Redis } from "ioredis";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { ProvincesModule } from "./provinces/provinces.module";
import { TermsModule } from "./terms/terms.module";
import { TasksModule } from "./tasks/tasks.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { ReportsModule } from "./reports/reports.module";
import { OverdueModule } from "./jobs/overdue/overdue.module";
import { DemandsModule } from './demands/demands.module';
import { EpicsModule } from './epics/epics.module';
import { FeaturesModule } from './features/features.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        // BullMQ, dışarıdan verilen bir ioredis örneği için `maxRetriesPerRequest: null` bekler.
        connection: new Redis(
          configService.get<string>("REDIS_URL") ?? "redis://localhost:6379",
          { maxRetriesPerRequest: null },
        ),
      }),
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProvincesModule,
    TermsModule,
    TasksModule,
    NotificationsModule,
    ReportsModule,
    OverdueModule,
    DemandsModule,
    EpicsModule,
    FeaturesModule,
    AiModule,
  ],
})
export class AppModule {}

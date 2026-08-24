import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";
import {
  OVERDUE_JOB_NAME,
  OVERDUE_QUEUE,
  OVERDUE_SCHEDULER_ID,
} from "./overdue.constants";

/**
 * Uygulama her başladığında sabit bir scheduler id ile "upsert" yapar — bu sayede
 * yeniden deploy'larda job tekrar tekrar birikmez, tek bir repeatable job garantilenir.
 */
@Injectable()
export class OverdueService implements OnModuleInit {
  private readonly logger = new Logger(OverdueService.name);

  constructor(
    @InjectQueue(OVERDUE_QUEUE) private readonly queue: Queue,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const pattern =
      this.configService.get<string>("OVERDUE_JOB_CRON") ?? "0 * * * *";

    await this.queue.upsertJobScheduler(
      OVERDUE_SCHEDULER_ID,
      { pattern },
      { name: OVERDUE_JOB_NAME },
    );

    this.logger.log(`Gecikme tespiti job'ı zamanlandı: "${pattern}"`);
  }
}

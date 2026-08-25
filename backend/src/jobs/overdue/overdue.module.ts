import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { NotificationsModule } from "../../notifications/notifications.module";
import { MailModule } from "../../mail/mail.module";
import { OVERDUE_QUEUE } from "./overdue.constants";
import { OverdueService } from "./overdue.service";
import { OverdueProcessor } from "./overdue.processor";

@Module({
  imports: [
    BullModule.registerQueue({ name: OVERDUE_QUEUE }),
    NotificationsModule,
    MailModule,
  ],
  providers: [OverdueService, OverdueProcessor],
})
export class OverdueModule {}

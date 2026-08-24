import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

/** Global modül — her yerde PrismaService'i tekrar import etmeye gerek kalmaz. */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}

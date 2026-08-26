import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { IsNotEmpty, IsObject, IsString } from "class-validator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { AiService } from "./ai.service";

export class GenerateDescriptionDto {
  @IsString()
  @IsNotEmpty()
  title!: string;
}

export class AnalyzeReportDto {
  @IsObject()
  reportData!: {
    totalTasks: number;
    completionRate: number;
    overdueCount: number;
    dueSoonCount: number;
    byStatus: Record<string, number>;
    topOverdueProvinces: { name: string; overdueCount: number }[];
  };
}

@UseGuards(JwtAuthGuard)
@Controller("ai")
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post("generate-description")
  async generateDescription(@Body() dto: GenerateDescriptionDto) {
    const description = await this.aiService.generateTaskDescription(dto.title);
    return { description };
  }

  @Post("analyze-report")
  async analyzeReport(@Body() dto: AnalyzeReportDto) {
    const analysis = await this.aiService.analyzeReportData(dto.reportData);
    return { analysis };
  }
}

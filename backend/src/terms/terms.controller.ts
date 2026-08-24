import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { Role } from "@deneyap/shared-types";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { TermsService } from "./terms.service";
import { CreateTermDto } from "./dto/create-term.dto";
import { UpdateTermDto } from "./dto/update-term.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("terms")
export class TermsController {
  constructor(private readonly termsService: TermsService) {}

  @Get()
  findAll() {
    return this.termsService.findAll();
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Post()
  create(@Body() dto: CreateTermDto) {
    return this.termsService.create(dto);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateTermDto) {
    return this.termsService.update(id, dto);
  }
}

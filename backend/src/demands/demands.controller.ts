import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { DemandsService } from './demands.service';
import { CreateDemandDto } from './dto/create-demand.dto';
import { UpdateDemandDto } from './dto/update-demand.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@deneyap/shared-types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('demands')
export class DemandsController {
  constructor(private readonly demandsService: DemandsService) {}

  @Roles(Role.MERKEZ_OPERASYON)
  @Post()
  create(@Body() createDemandDto: CreateDemandDto, @CurrentUser() user: AuthUser) {
    return this.demandsService.create(createDemandDto, user);
  }

  @Roles(Role.MERKEZ_OPERASYON, Role.KOORDINATOR)
  @Get()
  findAll() {
    return this.demandsService.findAll();
  }

  @Roles(Role.MERKEZ_OPERASYON, Role.KOORDINATOR)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.demandsService.findOne(id);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDemandDto: UpdateDemandDto) {
    return this.demandsService.update(id, updateDemandDto);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.demandsService.remove(id);
  }
}

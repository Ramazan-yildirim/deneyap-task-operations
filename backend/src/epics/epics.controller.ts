import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { EpicsService } from './epics.service';
import { CreateEpicDto } from './dto/create-epic.dto';
import { UpdateEpicDto } from './dto/update-epic.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@deneyap/shared-types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('epics')
export class EpicsController {
  constructor(private readonly epicsService: EpicsService) {}

  @Roles(Role.MERKEZ_OPERASYON)
  @Post()
  create(@Body() createEpicDto: CreateEpicDto, @CurrentUser() user: AuthUser) {
    return this.epicsService.create(createEpicDto, user);
  }

  @Roles(Role.MERKEZ_OPERASYON, Role.KOORDINATOR)
  @Get()
  findAll(@Query('demandId') demandId?: string) {
    return this.epicsService.findAll(demandId);
  }

  @Roles(Role.MERKEZ_OPERASYON, Role.KOORDINATOR)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.epicsService.findOne(id);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEpicDto: UpdateEpicDto) {
    return this.epicsService.update(id, updateEpicDto);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.epicsService.remove(id);
  }
}

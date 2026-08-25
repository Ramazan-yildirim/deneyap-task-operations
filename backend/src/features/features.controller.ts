import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { FeaturesService } from './features.service';
import { CreateFeatureDto } from './dto/create-feature.dto';
import { UpdateFeatureDto } from './dto/update-feature.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@deneyap/shared-types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('features')
export class FeaturesController {
  constructor(private readonly featuresService: FeaturesService) {}

  @Roles(Role.MERKEZ_OPERASYON)
  @Post()
  create(@Body() createFeatureDto: CreateFeatureDto, @CurrentUser() user: AuthUser) {
    return this.featuresService.create(createFeatureDto, user);
  }

  @Roles(Role.MERKEZ_OPERASYON, Role.KOORDINATOR)
  @Get()
  findAll(@Query('epicId') epicId?: string) {
    return this.featuresService.findAll(epicId);
  }

  @Roles(Role.MERKEZ_OPERASYON, Role.KOORDINATOR)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.featuresService.findOne(id);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFeatureDto: UpdateFeatureDto) {
    return this.featuresService.update(id, updateFeatureDto);
  }

  @Roles(Role.MERKEZ_OPERASYON)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.featuresService.remove(id);
  }
}

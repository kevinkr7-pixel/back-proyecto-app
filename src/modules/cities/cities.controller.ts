import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import type { PageDto } from '../../common/dto/page.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { RoleName } from '../role/role.enum';
import { CityPageOptionsDto } from '../locations/dto/city-page-options.dto';
import { CityResponse } from '../locations/locations.types';
import { CitiesService } from './cities.service';

@Controller('cities')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get()
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  list(@Query() pageOptionsDto: CityPageOptionsDto): Promise<PageDto<CityResponse>> {
    return this.citiesService.list(pageOptionsDto);
  }
}

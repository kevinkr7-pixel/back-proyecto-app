import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import type { PageDto } from '../../common/dto/page.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { RoleName } from '../role/role.enum';
import { CityPageOptionsDto } from './dto/city-page-options.dto';
import { DepartmentPageOptionsDto } from './dto/department-page-options.dto';
import { LocationsService } from './locations.service';
import { CityResponse, DepartmentResponse } from './locations.types';

@Controller('locations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Get('departments')
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  listDepartments(
    @Query() pageOptionsDto: DepartmentPageOptionsDto,
  ): Promise<PageDto<DepartmentResponse>> {
    return this.locationsService.listDepartments(pageOptionsDto);
  }

  @Get('cities')
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  listCities(@Query() pageOptionsDto: CityPageOptionsDto): Promise<PageDto<CityResponse>> {
    return this.locationsService.listCities(pageOptionsDto);
  }
}

import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import type { PageDto } from '../../common/dto/page.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { DepartmentPageOptionsDto } from '../locations/dto/department-page-options.dto';
import { DepartmentResponse } from '../locations/locations.types';
import { RoleName } from '../role/role.enum';
import { DepartmentsService } from './departments.service';

@Controller('departments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  list(@Query() pageOptionsDto: DepartmentPageOptionsDto): Promise<PageDto<DepartmentResponse>> {
    return this.departmentsService.list(pageOptionsDto);
  }
}

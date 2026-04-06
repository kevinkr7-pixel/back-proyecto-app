import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import type { PageDto } from '../../common/dto/page.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { RoleName } from '../role/role.enum';
import { IdentificationTypePageOptionsDto } from './dto/identification-type-page-options.dto';
import { IdentificationTypesService } from './identification-types.service';
import { IdentificationTypeResponse } from './identification-types.types';

@Controller('identification-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class IdentificationTypesController {
  constructor(
    private readonly identificationTypesService: IdentificationTypesService,
  ) {}

  @Get()
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  list(
    @Query() pageOptionsDto: IdentificationTypePageOptionsDto,
  ): Promise<PageDto<IdentificationTypeResponse>> {
    return this.identificationTypesService.list(pageOptionsDto);
  }
}

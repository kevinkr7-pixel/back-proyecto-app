import { Injectable } from '@nestjs/common';

import type { PageDto } from '../../common/dto/page.dto';
import { DepartmentPageOptionsDto } from '../locations/dto/department-page-options.dto';
import { LocationsService } from '../locations/locations.service';
import { DepartmentResponse } from '../locations/locations.types';

@Injectable()
export class DepartmentsService {
  constructor(private readonly locationsService: LocationsService) {}

  list(pageOptionsDto: DepartmentPageOptionsDto): Promise<PageDto<DepartmentResponse>> {
    return this.locationsService.listDepartments(pageOptionsDto);
  }
}

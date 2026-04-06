import { Injectable } from '@nestjs/common';

import type { PageDto } from '../../common/dto/page.dto';
import { CityPageOptionsDto } from '../locations/dto/city-page-options.dto';
import { LocationsService } from '../locations/locations.service';
import { CityResponse } from '../locations/locations.types';

@Injectable()
export class CitiesService {
  constructor(private readonly locationsService: LocationsService) {}

  list(pageOptionsDto: CityPageOptionsDto): Promise<PageDto<CityResponse>> {
    return this.locationsService.listCities(pageOptionsDto);
  }
}

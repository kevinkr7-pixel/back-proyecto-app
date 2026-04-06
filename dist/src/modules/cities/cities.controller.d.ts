import type { PageDto } from '../../common/dto/page.dto';
import { CityPageOptionsDto } from '../locations/dto/city-page-options.dto';
import { CityResponse } from '../locations/locations.types';
import { CitiesService } from './cities.service';
export declare class CitiesController {
    private readonly citiesService;
    constructor(citiesService: CitiesService);
    list(pageOptionsDto: CityPageOptionsDto): Promise<PageDto<CityResponse>>;
}

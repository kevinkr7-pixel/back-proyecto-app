import type { PageDto } from '../../common/dto/page.dto';
import { CityPageOptionsDto } from '../locations/dto/city-page-options.dto';
import { LocationsService } from '../locations/locations.service';
import { CityResponse } from '../locations/locations.types';
export declare class CitiesService {
    private readonly locationsService;
    constructor(locationsService: LocationsService);
    list(pageOptionsDto: CityPageOptionsDto): Promise<PageDto<CityResponse>>;
}

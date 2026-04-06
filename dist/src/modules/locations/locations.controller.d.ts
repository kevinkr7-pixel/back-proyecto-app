import type { PageDto } from '../../common/dto/page.dto';
import { CityPageOptionsDto } from './dto/city-page-options.dto';
import { DepartmentPageOptionsDto } from './dto/department-page-options.dto';
import { LocationsService } from './locations.service';
import { CityResponse, DepartmentResponse } from './locations.types';
export declare class LocationsController {
    private readonly locationsService;
    constructor(locationsService: LocationsService);
    listDepartments(pageOptionsDto: DepartmentPageOptionsDto): Promise<PageDto<DepartmentResponse>>;
    listCities(pageOptionsDto: CityPageOptionsDto): Promise<PageDto<CityResponse>>;
}

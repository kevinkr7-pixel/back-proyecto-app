import type { PageDto } from '../../common/dto/page.dto';
import { DepartmentPageOptionsDto } from '../locations/dto/department-page-options.dto';
import { LocationsService } from '../locations/locations.service';
import { DepartmentResponse } from '../locations/locations.types';
export declare class DepartmentsService {
    private readonly locationsService;
    constructor(locationsService: LocationsService);
    list(pageOptionsDto: DepartmentPageOptionsDto): Promise<PageDto<DepartmentResponse>>;
}

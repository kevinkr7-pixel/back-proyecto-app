import type { PageDto } from '../../common/dto/page.dto';
import { DepartmentPageOptionsDto } from '../locations/dto/department-page-options.dto';
import { DepartmentResponse } from '../locations/locations.types';
import { DepartmentsService } from './departments.service';
export declare class DepartmentsController {
    private readonly departmentsService;
    constructor(departmentsService: DepartmentsService);
    list(pageOptionsDto: DepartmentPageOptionsDto): Promise<PageDto<DepartmentResponse>>;
}

import { Repository } from 'typeorm';
import { PageDto } from '../../common/dto/page.dto';
import { CityPageOptionsDto } from './dto/city-page-options.dto';
import { DepartmentPageOptionsDto } from './dto/department-page-options.dto';
import { CityEntity } from './entities/city.entity';
import { DepartmentEntity } from './entities/department.entity';
import { CityResponse, DepartmentResponse } from './locations.types';
export declare class LocationsService {
    private readonly departmentRepository;
    private readonly cityRepository;
    constructor(departmentRepository: Repository<DepartmentEntity>, cityRepository: Repository<CityEntity>);
    listDepartments(pageOptionsDto: DepartmentPageOptionsDto): Promise<PageDto<DepartmentResponse>>;
    listCities(pageOptionsDto: CityPageOptionsDto): Promise<PageDto<CityResponse>>;
    private toDepartmentResponse;
    private toCityResponse;
}

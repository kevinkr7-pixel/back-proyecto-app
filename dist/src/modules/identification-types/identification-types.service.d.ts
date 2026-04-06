import { Repository } from 'typeorm';
import { PageDto } from '../../common/dto/page.dto';
import { IdentificationTypePageOptionsDto } from './dto/identification-type-page-options.dto';
import { IdentificationTypeEntity } from './entities/identification-type.entity';
import { IdentificationTypeResponse } from './identification-types.types';
export declare class IdentificationTypesService {
    private readonly identificationTypeRepository;
    constructor(identificationTypeRepository: Repository<IdentificationTypeEntity>);
    list(pageOptionsDto: IdentificationTypePageOptionsDto): Promise<PageDto<IdentificationTypeResponse>>;
    existsByCode(code: string): Promise<boolean>;
    private toIdentificationTypeResponse;
}

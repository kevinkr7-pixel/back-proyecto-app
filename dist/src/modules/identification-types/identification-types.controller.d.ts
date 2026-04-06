import type { PageDto } from '../../common/dto/page.dto';
import { IdentificationTypePageOptionsDto } from './dto/identification-type-page-options.dto';
import { IdentificationTypesService } from './identification-types.service';
import { IdentificationTypeResponse } from './identification-types.types';
export declare class IdentificationTypesController {
    private readonly identificationTypesService;
    constructor(identificationTypesService: IdentificationTypesService);
    list(pageOptionsDto: IdentificationTypePageOptionsDto): Promise<PageDto<IdentificationTypeResponse>>;
}

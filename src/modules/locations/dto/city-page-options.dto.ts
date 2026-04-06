import { IsOptional, IsUUID } from 'class-validator';

import { PageOptionsDto } from '../../../common/dto/page-options.dto';

export class CityPageOptionsDto extends PageOptionsDto {
  @IsOptional()
  @IsUUID('4', { message: 'departmentId debe ser un UUID válido' })
  departmentId?: string;
}

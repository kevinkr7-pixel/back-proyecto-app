import { Type } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

import { PageOptionsDto } from '../../../common/dto/page-options.dto';

export class IdentificationTypePageOptionsDto extends PageOptionsDto {
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;
}

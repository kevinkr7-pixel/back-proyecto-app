import { IsIn, IsOptional } from 'class-validator';

import { PageOptionsDto } from '../../../common/dto/page-options.dto';
import { RoleName } from '../../role/role.enum';

export class UserPageOptionsDto extends PageOptionsDto {
  @IsOptional()
  @IsIn(Object.values(RoleName))
  roleName?: RoleName;
}


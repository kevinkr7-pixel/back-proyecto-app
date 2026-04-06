import { IsIn, IsOptional } from 'class-validator';

import { PageOptionsDto } from '../../../common/dto/page-options.dto';

export class InstructorActivitySubmissionsQueryDto extends PageOptionsDto {
  @IsOptional()
  @IsIn(['pending', 'submitted', 'reviewed'])
  status?: 'pending' | 'submitted' | 'reviewed';
}

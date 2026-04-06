import { IsOptional, IsUUID } from 'class-validator';

import { PageOptionsDto } from '../../../common/dto/page-options.dto';

export class InstructorGradebookQueryDto extends PageOptionsDto {
  @IsOptional()
  @IsUUID()
  subjectId?: string;
}

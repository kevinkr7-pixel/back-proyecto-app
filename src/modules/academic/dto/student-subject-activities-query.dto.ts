import { IsUUID } from 'class-validator';

import { PageOptionsDto } from '../../../common/dto/page-options.dto';

export class StudentSubjectActivitiesQueryDto extends PageOptionsDto {
  @IsUUID()
  subjectId: string;
}

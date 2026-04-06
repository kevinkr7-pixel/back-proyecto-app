import { IsUUID } from 'class-validator';

export class InstructorGradeEntriesQueryDto {
  @IsUUID('4')
  studentId: string;

  @IsUUID('4')
  subjectId: string;
}

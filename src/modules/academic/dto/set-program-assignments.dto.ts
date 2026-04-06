import { ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class SetProgramAssignmentsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  programIds: string[];
}

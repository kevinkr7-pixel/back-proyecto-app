import { IsOptional, IsUUID } from 'class-validator';

export class AssignInstructorDto {
  @IsOptional()
  @IsUUID()
  instructorId?: string;
}

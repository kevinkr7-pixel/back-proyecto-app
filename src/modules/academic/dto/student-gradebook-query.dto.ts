import { IsOptional, IsUUID } from 'class-validator';

export class StudentGradebookQueryDto {
  @IsOptional()
  @IsUUID()
  programId?: string;
}


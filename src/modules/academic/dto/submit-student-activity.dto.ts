import { IsOptional, IsString, MaxLength } from 'class-validator';

export class SubmitStudentActivityDto {
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  submissionText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  attachmentUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  attachmentName?: string;
}

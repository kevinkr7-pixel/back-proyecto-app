import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class ReviewInstructorActivitySubmissionDto {
  @IsOptional()
  @IsString()
  @MaxLength(2500)
  teacherFeedback?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  score?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100)
  percentage?: number;

  @IsOptional()
  @IsString()
  @MaxLength(800)
  observations?: string;
}

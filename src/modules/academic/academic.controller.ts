import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  Post,
  Req,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { extname, join } from 'path';
import { existsSync, mkdirSync, unlinkSync } from 'fs';
import { randomUUID } from 'crypto';
import { diskStorage } from 'multer';

import { AuthUser } from '../../common/decorators/auth-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { RoleName } from '../role/role.enum';
import { CreateInstructorActivityDto } from './dto/create-instructor-activity.dto';
import { CreateInstructorGradeEntryDto } from './dto/create-instructor-grade-entry.dto';
import { InstructorActivitySubmissionsQueryDto } from './dto/instructor-activity-submissions-query.dto';
import { InstructorActivitiesQueryDto } from './dto/instructor-activities-query.dto';
import { InstructorGradeEntriesQueryDto } from './dto/instructor-grade-entries-query.dto';
import { InstructorGradebookQueryDto } from './dto/instructor-gradebook-query.dto';
import { InstructorStudentsQueryDto } from './dto/instructor-students-query.dto';
import { SetProgramAssignmentsDto } from './dto/set-program-assignments.dto';
import { SetSubjectAssignmentsDto } from './dto/set-subject-assignments.dto';
import { SubmitStudentActivityDto } from './dto/submit-student-activity.dto';
import { ReviewInstructorActivitySubmissionDto } from './dto/review-instructor-activity-submission.dto';
import { StudentActivitiesQueryDto } from './dto/student-activities-query.dto';
import { StudentGradebookQueryDto } from './dto/student-gradebook-query.dto';
import { StudentProgramsQueryDto } from './dto/student-programs-query.dto';
import { StudentSubjectActivitiesQueryDto } from './dto/student-subject-activities-query.dto';
import { StudentSubjectsQueryDto } from './dto/student-subjects-query.dto';
import { UpdateInstructorGradeEntryDto } from './dto/update-instructor-grade-entry.dto';
import { AcademicService } from './academic.service';

const INSTRUCTOR_ACTIVITY_UPLOAD_DIR = join(
  process.cwd(),
  'uploads',
  'academic-activities',
);
const STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR = join(
  process.cwd(),
  'uploads',
  'academic-submissions',
);
const MAX_ACTIVITY_ATTACHMENT_SIZE_BYTES = 15 * 1024 * 1024;
const INSTRUCTOR_ACTIVITY_UPLOAD_SEGMENT = 'academic-activities';
const STUDENT_ACTIVITY_SUBMISSION_UPLOAD_SEGMENT = 'academic-submissions';

const ALLOWED_ACTIVITY_ATTACHMENT_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.zip',
  '.rar',
  '.7z',
  '.txt',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

const ALLOWED_ACTIVITY_ATTACHMENT_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip',
  'application/x-zip-compressed',
  'application/x-rar-compressed',
  'application/x-7z-compressed',
  'text/plain',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

function ensureInstructorActivityUploadDirectory(): void {
  if (existsSync(INSTRUCTOR_ACTIVITY_UPLOAD_DIR)) {
    return;
  }

  mkdirSync(INSTRUCTOR_ACTIVITY_UPLOAD_DIR, { recursive: true });
}

function ensureStudentActivitySubmissionUploadDirectory(): void {
  if (existsSync(STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR)) {
    return;
  }

  mkdirSync(STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR, { recursive: true });
}

function normalizeAttachmentName(originalName: string): string {
  const trimmed = originalName.trim();
  if (!trimmed) {
    return 'adjunto';
  }

  return trimmed.length > 255 ? trimmed.slice(0, 255) : trimmed;
}

function buildAttachmentPublicUrl(
  request: Request,
  directorySegment: string,
  filename: string,
): string {
  return `${request.protocol}://${request.get('host')}/uploads/${directorySegment}/${filename}`;
}

interface UploadedAttachmentFile {
  filename: string;
  originalname: string;
  mimetype: string;
  size: number;
}

@Controller('academic')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AcademicController {
  constructor(private readonly academicService: AcademicService) {}

  @Put('instructors/:instructorId/programs')
  @Roles(RoleName.ADMINISTRADOR)
  assignProgramsToInstructor(
    @Param('instructorId', new ParseUUIDPipe()) instructorId: string,
    @Body() setProgramAssignmentsDto: SetProgramAssignmentsDto,
  ) {
    return this.academicService.setInstructorPrograms(
      instructorId,
      setProgramAssignmentsDto,
    );
  }

  @Put('students/:studentId/programs')
  @Roles(RoleName.ADMINISTRADOR)
  assignProgramsToStudent(
    @Param('studentId', new ParseUUIDPipe()) studentId: string,
    @Body() setProgramAssignmentsDto: SetProgramAssignmentsDto,
  ) {
    return this.academicService.setStudentPrograms(studentId, setProgramAssignmentsDto);
  }

  @Put('instructors/:instructorId/subjects')
  @Roles(RoleName.ADMINISTRADOR)
  assignSubjectsToInstructor(
    @Param('instructorId', new ParseUUIDPipe()) instructorId: string,
    @Body() setSubjectAssignmentsDto: SetSubjectAssignmentsDto,
  ) {
    return this.academicService.setInstructorSubjects(
      instructorId,
      setSubjectAssignmentsDto,
    );
  }

  @Get('admin-overview')
  @Roles(RoleName.ADMINISTRADOR)
  adminOverview() {
    return this.academicService.getAdminOverview();
  }

  @Get('me')
  me(@AuthUser() user: AuthenticatedUser) {
    return this.academicService.getMyAcademicContext(user.id, user.role.name);
  }

  @Get('instructor/grades')
  @Roles(RoleName.INSTRUCTOR)
  listInstructorGradeEntries(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: InstructorGradeEntriesQueryDto,
  ) {
    return this.academicService.getInstructorGradeEntries(user.id, queryDto);
  }

  @Get('instructor/gradebook')
  @Roles(RoleName.INSTRUCTOR)
  listInstructorGradebook(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: InstructorGradebookQueryDto,
  ) {
    return this.academicService.getInstructorGradebook(user.id, queryDto);
  }

  @Get('instructor/activities')
  @Roles(RoleName.INSTRUCTOR)
  listInstructorActivities(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: InstructorActivitiesQueryDto,
  ) {
    return this.academicService.getInstructorActivitiesPage(user.id, queryDto);
  }

  @Get('instructor/activities/:activityId/submissions')
  @Roles(RoleName.INSTRUCTOR)
  listInstructorActivitySubmissions(
    @AuthUser() user: AuthenticatedUser,
    @Param('activityId', new ParseUUIDPipe()) activityId: string,
    @Query() queryDto: InstructorActivitySubmissionsQueryDto,
  ) {
    return this.academicService.getInstructorActivitySubmissionsPage(
      user.id,
      activityId,
      queryDto,
    );
  }

  @Patch('instructor/activities/:activityId/submissions/:studentId')
  @Roles(RoleName.INSTRUCTOR)
  reviewInstructorActivitySubmission(
    @AuthUser() user: AuthenticatedUser,
    @Param('activityId', new ParseUUIDPipe()) activityId: string,
    @Param('studentId', new ParseUUIDPipe()) studentId: string,
    @Body()
    reviewInstructorActivitySubmissionDto: ReviewInstructorActivitySubmissionDto,
  ) {
    return this.academicService.reviewInstructorActivitySubmission(
      user.id,
      activityId,
      studentId,
      reviewInstructorActivitySubmissionDto,
    );
  }

  @Get('instructor/students')
  @Roles(RoleName.INSTRUCTOR)
  listInstructorStudents(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: InstructorStudentsQueryDto,
  ) {
    return this.academicService.getInstructorStudentsPage(user.id, queryDto);
  }

  @Get('student/gradebook')
  @Roles(RoleName.ESTUDIANTE)
  listStudentGradebook(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: StudentGradebookQueryDto,
  ) {
    return this.academicService.getStudentGradebook(user.id, queryDto);
  }

  @Get('student/activities')
  @Roles(RoleName.ESTUDIANTE)
  listStudentActivities(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: StudentActivitiesQueryDto,
  ) {
    return this.academicService.getStudentActivitiesPage(user.id, queryDto);
  }

  @Post('student/activities/:activityId/submission')
  @Roles(RoleName.ESTUDIANTE)
  @UseInterceptors(
    FileInterceptor('attachment', {
      storage: diskStorage({
        destination: (_request, _file, callback) => {
          ensureStudentActivitySubmissionUploadDirectory();
          callback(null, STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR);
        },
        filename: (_request, file, callback) => {
          const extension = extname(file.originalname).toLowerCase();
          callback(null, `${Date.now()}-${randomUUID()}${extension}`);
        },
      }),
      limits: {
        fileSize: MAX_ACTIVITY_ATTACHMENT_SIZE_BYTES,
      },
      fileFilter: (_request, file, callback) => {
        const extension = extname(file.originalname).toLowerCase();
        const mimeType = file.mimetype.toLowerCase();

        if (
          !ALLOWED_ACTIVITY_ATTACHMENT_EXTENSIONS.has(extension) ||
          !ALLOWED_ACTIVITY_ATTACHMENT_MIME_TYPES.has(mimeType)
        ) {
          callback(
            new BadRequestException(
              'Formato de archivo no permitido para la entrega',
            ),
            false,
          );
          return;
        }

        callback(null, true);
      },
    }),
  )
  async submitStudentActivity(
    @AuthUser() user: AuthenticatedUser,
    @Param('activityId', new ParseUUIDPipe()) activityId: string,
    @Req() request: Request,
    @Body() submitStudentActivityDto: SubmitStudentActivityDto,
    @UploadedFile() attachmentFile?: UploadedAttachmentFile,
  ) {
    const uploadedFilePath =
      attachmentFile && attachmentFile.filename
        ? join(STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR, attachmentFile.filename)
        : null;

    const attachment =
      attachmentFile && attachmentFile.filename
        ? {
            attachmentUrl: buildAttachmentPublicUrl(
              request,
              STUDENT_ACTIVITY_SUBMISSION_UPLOAD_SEGMENT,
              attachmentFile.filename,
            ),
            attachmentName: normalizeAttachmentName(attachmentFile.originalname),
          }
        : undefined;

    try {
      return await this.academicService.submitStudentActivity(
        user.id,
        activityId,
        submitStudentActivityDto,
        attachment,
      );
    } catch (error) {
      if (uploadedFilePath && existsSync(uploadedFilePath)) {
        unlinkSync(uploadedFilePath);
      }
      throw error;
    }
  }

  @Get('student/programs')
  @Roles(RoleName.ESTUDIANTE)
  listStudentPrograms(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: StudentProgramsQueryDto,
  ) {
    return this.academicService.getStudentProgramsPage(user.id, queryDto);
  }

  @Get('student/subjects')
  @Roles(RoleName.ESTUDIANTE)
  listStudentSubjects(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: StudentSubjectsQueryDto,
  ) {
    return this.academicService.getStudentSubjectsPage(user.id, queryDto);
  }

  @Get('student/subject-activities')
  @Roles(RoleName.ESTUDIANTE)
  listStudentSubjectActivities(
    @AuthUser() user: AuthenticatedUser,
    @Query() queryDto: StudentSubjectActivitiesQueryDto,
  ) {
    return this.academicService.getStudentSubjectActivitiesPage(user.id, queryDto);
  }

  @Post('instructor/grades')
  @Roles(RoleName.INSTRUCTOR)
  createInstructorGradeEntry(
    @AuthUser() user: AuthenticatedUser,
    @Body() createInstructorGradeEntryDto: CreateInstructorGradeEntryDto,
  ) {
    return this.academicService.createInstructorGradeEntry(
      user.id,
      createInstructorGradeEntryDto,
    );
  }

  @Post('instructor/activities')
  @Roles(RoleName.INSTRUCTOR)
  @UseInterceptors(
    FileInterceptor('attachment', {
      storage: diskStorage({
        destination: (_request, _file, callback) => {
          ensureInstructorActivityUploadDirectory();
          callback(null, INSTRUCTOR_ACTIVITY_UPLOAD_DIR);
        },
        filename: (_request, file, callback) => {
          const extension = extname(file.originalname).toLowerCase();
          callback(null, `${Date.now()}-${randomUUID()}${extension}`);
        },
      }),
      limits: {
        fileSize: MAX_ACTIVITY_ATTACHMENT_SIZE_BYTES,
      },
      fileFilter: (_request, file, callback) => {
        const extension = extname(file.originalname).toLowerCase();
        const mimeType = file.mimetype.toLowerCase();

        if (
          !ALLOWED_ACTIVITY_ATTACHMENT_EXTENSIONS.has(extension) ||
          !ALLOWED_ACTIVITY_ATTACHMENT_MIME_TYPES.has(mimeType)
        ) {
          callback(
            new BadRequestException(
              'Formato de archivo no permitido para la actividad',
            ),
            false,
          );
          return;
        }

        callback(null, true);
      },
    }),
  )
  async createInstructorActivity(
    @AuthUser() user: AuthenticatedUser,
    @Req() request: Request,
    @Body() createInstructorActivityDto: CreateInstructorActivityDto,
    @UploadedFile() attachmentFile?: UploadedAttachmentFile,
  ) {
    const uploadedFilePath =
      attachmentFile && attachmentFile.filename
        ? join(INSTRUCTOR_ACTIVITY_UPLOAD_DIR, attachmentFile.filename)
        : null;

    const attachment =
      attachmentFile && attachmentFile.filename
        ? {
            attachmentUrl: buildAttachmentPublicUrl(
              request,
              INSTRUCTOR_ACTIVITY_UPLOAD_SEGMENT,
              attachmentFile.filename,
            ),
            attachmentName: normalizeAttachmentName(attachmentFile.originalname),
            attachmentMimeType: attachmentFile.mimetype ?? '',
            attachmentSize: attachmentFile.size ?? 0,
          }
        : undefined;

    try {
      return await this.academicService.createInstructorActivity(
        user.id,
        createInstructorActivityDto,
        attachment,
      );
    } catch (error) {
      if (uploadedFilePath && existsSync(uploadedFilePath)) {
        unlinkSync(uploadedFilePath);
      }
      throw error;
    }
  }

  @Patch('instructor/grades/:entryId')
  @Roles(RoleName.INSTRUCTOR)
  updateInstructorGradeEntry(
    @AuthUser() user: AuthenticatedUser,
    @Param('entryId', new ParseUUIDPipe()) entryId: string,
    @Body() updateInstructorGradeEntryDto: UpdateInstructorGradeEntryDto,
  ) {
    return this.academicService.updateInstructorGradeEntry(
      user.id,
      entryId,
      updateInstructorGradeEntryDto,
    );
  }

  @Delete('instructor/grades/:entryId')
  @Roles(RoleName.INSTRUCTOR)
  deleteInstructorGradeEntry(
    @AuthUser() user: AuthenticatedUser,
    @Param('entryId', new ParseUUIDPipe()) entryId: string,
  ) {
    return this.academicService.deleteInstructorGradeEntry(user.id, entryId);
  }
}

import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository } from 'typeorm';

import { PageDto } from '../../common/dto/page.dto';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { MailService } from '../mail/mail.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ProgramResponse } from '../programs/programs.types';
import { ProgramsService } from '../programs/programs.service';
import { RoleName } from '../role/role.enum';
import { UserEntity } from '../user/user.entity';
import { CreateInstructorActivityDto } from './dto/create-instructor-activity.dto';
import { CreateInstructorGradeEntryDto } from './dto/create-instructor-grade-entry.dto';
import { InstructorActivitySubmissionsQueryDto } from './dto/instructor-activity-submissions-query.dto';
import { InstructorActivitiesQueryDto } from './dto/instructor-activities-query.dto';
import { InstructorGradeEntriesQueryDto } from './dto/instructor-grade-entries-query.dto';
import { InstructorGradebookQueryDto } from './dto/instructor-gradebook-query.dto';
import { InstructorStudentsQueryDto } from './dto/instructor-students-query.dto';
import { SetProgramAssignmentsDto } from './dto/set-program-assignments.dto';
import { SetSubjectAssignmentsDto } from './dto/set-subject-assignments.dto';
import { ReviewInstructorActivitySubmissionDto } from './dto/review-instructor-activity-submission.dto';
import { SubmitStudentActivityDto } from './dto/submit-student-activity.dto';
import { StudentActivitiesQueryDto } from './dto/student-activities-query.dto';
import { StudentGradebookQueryDto } from './dto/student-gradebook-query.dto';
import { StudentProgramsQueryDto } from './dto/student-programs-query.dto';
import { StudentSubjectActivitiesQueryDto } from './dto/student-subject-activities-query.dto';
import { StudentSubjectsQueryDto } from './dto/student-subjects-query.dto';
import { UpdateInstructorGradeEntryDto } from './dto/update-instructor-grade-entry.dto';
import { ActivityEntity } from './entities/activity.entity';
import { ActivitySubmissionEntity } from './entities/activity-submission.entity';
import { GradeEntryEntity } from './entities/grade-entry.entity';
import { InstructorProgramEntity } from './entities/instructor-program.entity';
import { InstructorSubjectEntity } from './entities/instructor-subject.entity';
import { ProgramEntity } from './entities/program.entity';
import { StudentProgramEntity } from './entities/student-program.entity';
import { SubjectEntity } from './entities/subject.entity';

export interface InstructorSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ProgramSummaryResponse {
  id: string;
  name: string;
  code: string;
}

export interface InstructorSubjectOverviewItem {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  isActive: boolean;
  programId: string;
  programName: string;
  programCode: string;
}

export interface InstructorOverviewItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  programIds: string[];
  subjectIds: string[];
  subjects: InstructorSubjectOverviewItem[];
}

export interface StudentOverviewItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  instructorId: string | null;
  instructor: InstructorSummary | null;
  programIds: string[];
}

export interface InstructorStudentItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  programs: ProgramSummaryResponse[];
}

export interface AcademicSubjectItem {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isActive: boolean;
  program: ProgramSummaryResponse;
  instructors: InstructorSummary[];
}

export interface InstructorGradeEntryItem {
  id: string;
  studentId: string;
  subjectId: string;
  programId: string;
  title: string;
  percentage: number;
  score: number;
  weightedScore: number;
  observations: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InstructorGradeTotals {
  totalPercentage: number;
  finalScore: number;
}

export interface InstructorGradeEntriesResponse {
  studentId: string;
  subjectId: string;
  entries: InstructorGradeEntryItem[];
  totals: InstructorGradeTotals;
}

export interface InstructorGradebookActivity {
  title: string;
  percentage: number;
  score: number;
  weightedScore: number;
  observations: string | null;
}

export interface InstructorGradebookRow {
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentDocumentType: string | null;
  studentDocumentNumber: string | null;
  programId: string;
  programName: string;
  programCode: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  gradesCount: number;
  totalPercentage: number;
  finalScore: number;
  activities: InstructorGradebookActivity[];
}

export interface AcademicAverageSummary {
  totalItems: number;
  gradedItems: number;
  pendingItems: number;
  gradeAverage: number;
  courseAverage: number;
  gradeAveragePercentage: number;
  courseAveragePercentage: number;
}

export interface InstructorGradebookResponse {
  data: InstructorGradebookRow[];
  meta: PageMetaDto;
  summary: AcademicAverageSummary;
}

export interface StudentGradebookActivity {
  title: string;
  percentage: number;
  score: number;
  weightedScore: number;
  observations: string | null;
}

export interface StudentSubjectGradebookItem {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  subjectDescription: string | null;
  isActive: boolean;
  gradesCount: number;
  totalPercentage: number;
  finalScore: number;
  activities: StudentGradebookActivity[];
}

export interface StudentProgramGradebookItem {
  programId: string;
  programName: string;
  programCode: string;
  subjects: StudentSubjectGradebookItem[];
}

export interface StudentGradebookResponse {
  programs: StudentProgramGradebookItem[];
  summary: AcademicAverageSummary;
}

export interface InstructorStudentPageItem extends InstructorStudentItem {
  linkedSubjectsCount: number;
  gradeEntriesCount: number;
  lastGradeAt: Date | null;
}

export interface StudentProgramPageItem {
  programId: string;
  programName: string;
  programCode: string;
  programDescription: string | null;
  isActive: boolean;
  subjectsCount: number;
  gradedSubjectsCount: number;
  finalScore: number;
}

export interface StudentSubjectPageItem {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  subjectDescription: string | null;
  isActive: boolean;
  programId: string;
  programName: string;
  programCode: string;
  gradesCount: number;
  totalPercentage: number;
  finalScore: number;
  lastActivityAt: Date | null;
}

export interface StudentSubjectActivityItem extends StudentGradebookActivity {
  id: string;
  createdAt: Date;
}

export interface StudentSubjectActivitiesResponse {
  subject: {
    id: string;
    name: string;
    code: string;
    description: string | null;
    programId: string;
    programName: string;
    programCode: string;
  };
  totals: {
    gradesCount: number;
    totalPercentage: number;
    finalScore: number;
  };
  data: StudentSubjectActivityItem[];
  meta: PageMetaDto;
}

export interface InstructorActivityPageItem {
  id: string;
  title: string;
  description: string | null;
  semester: number;
  percentage: number | null;
  dueDate: Date | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  attachmentMimeType: string | null;
  attachmentSize: number | null;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  programId: string;
  programCode: string;
  programName: string;
  createdAt: Date;
}

export type ActivitySubmissionStatus = 'pending' | 'submitted' | 'reviewed';

export interface ActivitySubmissionGradeItem {
  entryId: string;
  title: string;
  percentage: number;
  score: number;
  weightedScore: number;
  observations: string | null;
  gradedAt: Date;
}

export interface ActivitySubmissionItem {
  id: string;
  status: ActivitySubmissionStatus;
  submissionText: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  teacherFeedback: string | null;
  grade: ActivitySubmissionGradeItem | null;
  submittedAt: Date | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StudentActivityPageItem extends InstructorActivityPageItem {
  instructorId: string;
  instructorName: string;
  submission: ActivitySubmissionItem | null;
}

export interface InstructorActivitySubmissionPageItem {
  studentId: string;
  studentName: string;
  studentEmail: string;
  status: ActivitySubmissionStatus;
  submission: ActivitySubmissionItem | null;
}

export interface MyAcademicContext {
  roleName: RoleName;
  instructor: InstructorSummary | null;
  assignedPrograms: ProgramResponse[];
  managedPrograms: ProgramResponse[];
  assignedSubjects: AcademicSubjectItem[];
  managedSubjects: AcademicSubjectItem[];
  myStudents: InstructorStudentItem[];
}

export interface AdminOverviewResponse {
  programs: ProgramResponse[];
  instructors: InstructorOverviewItem[];
  students: StudentOverviewItem[];
}

interface InstructorSubjectsMapValue {
  subjectIds: string[];
  subjects: InstructorSubjectOverviewItem[];
}

interface ActivityAttachmentInput {
  attachmentUrl: string;
  attachmentName: string;
  attachmentMimeType: string;
  attachmentSize: number;
}

interface InstructorGradebookRawRow {
  studentId: string;
  studentFirstName: string;
  studentLastName: string;
  studentEmail: string;
  studentDocumentType: string | null;
  studentDocumentNumber: string | null;
  programId: string;
  programName: string;
  programCode: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
}

@Injectable()
export class AcademicService {
  private readonly logger = new Logger(AcademicService.name);

  constructor(
    @InjectRepository(InstructorProgramEntity)
    private readonly instructorProgramRepository: Repository<InstructorProgramEntity>,
    @InjectRepository(StudentProgramEntity)
    private readonly studentProgramRepository: Repository<StudentProgramEntity>,
    @InjectRepository(InstructorSubjectEntity)
    private readonly instructorSubjectRepository: Repository<InstructorSubjectEntity>,
    @InjectRepository(SubjectEntity)
    private readonly subjectRepository: Repository<SubjectEntity>,
    @InjectRepository(GradeEntryEntity)
    private readonly gradeEntryRepository: Repository<GradeEntryEntity>,
    @InjectRepository(ActivityEntity)
    private readonly activityRepository: Repository<ActivityEntity>,
    @InjectRepository(ActivitySubmissionEntity)
    private readonly activitySubmissionRepository: Repository<ActivitySubmissionEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly programsService: ProgramsService,
    private readonly notificationsService: NotificationsService,
    private readonly mailService: MailService,
  ) {}

  async setInstructorPrograms(
    instructorId: string,
    setProgramAssignmentsDto: SetProgramAssignmentsDto,
  ): Promise<{ instructorId: string; programIds: string[] }> {
    const instructor = await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    const normalizedProgramIds = [...new Set(setProgramAssignmentsDto.programIds ?? [])];
    await this.programsService.validateProgramIds(normalizedProgramIds);

    await this.instructorProgramRepository.delete({ instructorId: instructor.id });

    if (normalizedProgramIds.length > 0) {
      const rows = normalizedProgramIds.map((programId) =>
        this.instructorProgramRepository.create({
          instructorId: instructor.id,
          programId,
        }),
      );

      await this.instructorProgramRepository.save(rows);
    }

    await this.syncInstructorSubjectsByPrograms(instructor.id, normalizedProgramIds);

    return {
      instructorId: instructor.id,
      programIds: normalizedProgramIds,
    };
  }

  async setStudentPrograms(
    studentId: string,
    setProgramAssignmentsDto: SetProgramAssignmentsDto,
  ): Promise<{ studentId: string; programIds: string[] }> {
    const student = await this.findUserByRoleOrFail(
      studentId,
      RoleName.ESTUDIANTE,
      'Estudiante no encontrado',
    );

    const normalizedProgramIds = [...new Set(setProgramAssignmentsDto.programIds ?? [])];

    if (normalizedProgramIds.length > 1) {
      throw new BadRequestException(
        'Cada estudiante solo puede estar asignado a un programa',
      );
    }

    await this.programsService.validateProgramIds(normalizedProgramIds);

    await this.studentProgramRepository.delete({ studentId: student.id });

    if (normalizedProgramIds.length > 0) {
      const rows = normalizedProgramIds.map((programId) =>
        this.studentProgramRepository.create({
          studentId: student.id,
          programId,
        }),
      );

      await this.studentProgramRepository.save(rows);
    }

    return {
      studentId: student.id,
      programIds: normalizedProgramIds,
    };
  }

  async setInstructorSubjects(
    instructorId: string,
    setSubjectAssignmentsDto: SetSubjectAssignmentsDto,
  ): Promise<{ instructorId: string; subjectIds: string[] }> {
    const instructor = await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    const normalizedSubjectIds = [...new Set(setSubjectAssignmentsDto.subjectIds ?? [])];

    const subjects =
      normalizedSubjectIds.length > 0
        ? await this.subjectRepository.find({
            where: { id: In(normalizedSubjectIds) },
          })
        : [];

    if (subjects.length !== normalizedSubjectIds.length) {
      throw new BadRequestException('Una o más materias no existen');
    }

    if (normalizedSubjectIds.length > 0) {
      const instructorProgramAssignments = await this.instructorProgramRepository.find({
        where: { instructorId: instructor.id },
      });

      const instructorProgramIds = new Set(
        instructorProgramAssignments.map((assignment) => assignment.programId),
      );

      const hasInvalidProgramAssignment = subjects.some(
        (subject) => !instructorProgramIds.has(subject.programId),
      );

      if (hasInvalidProgramAssignment) {
        throw new BadRequestException(
          'Solo puedes asignar materias de programas asociados al instructor',
        );
      }
    }

    await this.instructorSubjectRepository.delete({ instructorId: instructor.id });

    if (normalizedSubjectIds.length > 0) {
      const rows = normalizedSubjectIds.map((subjectId) =>
        this.instructorSubjectRepository.create({
          instructorId: instructor.id,
          subjectId,
        }),
      );

      await this.instructorSubjectRepository.save(rows);
    }

    return {
      instructorId: instructor.id,
      subjectIds: normalizedSubjectIds,
    };
  }

  async getAdminOverview(): Promise<AdminOverviewResponse> {
    const programs = await this.programsService.listAllPrograms();

    const instructors = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('role.name = :roleName', { roleName: RoleName.INSTRUCTOR })
      .orderBy('user.firstName', 'ASC')
      .addOrderBy('user.lastName', 'ASC')
      .getMany();

    const students = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.instructor', 'instructor')
      .where('role.name = :roleName', { roleName: RoleName.ESTUDIANTE })
      .orderBy('user.firstName', 'ASC')
      .addOrderBy('user.lastName', 'ASC')
      .getMany();

    const instructorProgramMap = await this.getProgramIdsMapByInstructor(
      instructors.map((item) => item.id),
    );

    const instructorSubjectsMap = await this.getInstructorSubjectsMap(
      instructors.map((item) => item.id),
    );

    const studentProgramMap = await this.getProgramIdsMapByStudent(
      students.map((item) => item.id),
    );

    return {
      programs,
      instructors: instructors.map((instructor) => {
        const subjectAssignments = instructorSubjectsMap.get(instructor.id) ?? {
          subjectIds: [],
          subjects: [],
        };

        return {
          id: instructor.id,
          firstName: instructor.firstName,
          lastName: instructor.lastName,
          email: instructor.email,
          isActive: instructor.isActive,
          programIds: instructorProgramMap.get(instructor.id) ?? [],
          subjectIds: subjectAssignments.subjectIds,
          subjects: subjectAssignments.subjects,
        };
      }),
      students: students.map((student) => ({
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        isActive: student.isActive,
        instructorId: student.instructorId,
        instructor: student.instructor
          ? {
              id: student.instructor.id,
              firstName: student.instructor.firstName,
              lastName: student.instructor.lastName,
              email: student.instructor.email,
            }
          : null,
        programIds: studentProgramMap.get(student.id) ?? [],
      })),
    };
  }

  async getMyAcademicContext(userId: string, roleName: RoleName): Promise<MyAcademicContext> {
    let instructor: InstructorSummary | null = null;
    let assignedPrograms: ProgramResponse[] = [];
    let managedPrograms: ProgramResponse[] = [];
    let assignedSubjects: AcademicSubjectItem[] = [];
    let managedSubjects: AcademicSubjectItem[] = [];
    let myStudents: InstructorStudentItem[] = [];

    if (roleName === RoleName.ESTUDIANTE) {
      const student = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.instructor', 'instructor')
        .where('user.id = :userId', { userId })
        .getOne();

      if (student?.instructor) {
        instructor = {
          id: student.instructor.id,
          firstName: student.instructor.firstName,
          lastName: student.instructor.lastName,
          email: student.instructor.email,
        };
      }

      assignedPrograms = await this.getProgramsForStudent(userId);
      assignedSubjects = await this.getSubjectsForStudent(userId);
    }

    if (roleName === RoleName.INSTRUCTOR) {
      managedPrograms = await this.getProgramsForInstructor(userId);
      managedSubjects = await this.getSubjectsForInstructor(userId);
      myStudents = await this.getInstructorStudents(userId);
    }

    return {
      roleName,
      instructor,
      assignedPrograms,
      managedPrograms,
      assignedSubjects,
      managedSubjects,
      myStudents,
    };
  }

  async getInstructorGradeEntries(
    instructorId: string,
    queryDto: InstructorGradeEntriesQueryDto,
  ): Promise<InstructorGradeEntriesResponse> {
    await this.assertInstructorCanManageGrade(
      instructorId,
      queryDto.studentId,
      queryDto.subjectId,
    );

    const rows = await this.gradeEntryRepository
      .createQueryBuilder('entry')
      .where('entry.instructorId = :instructorId', { instructorId })
      .andWhere('entry.studentId = :studentId', { studentId: queryDto.studentId })
      .andWhere('entry.subjectId = :subjectId', { subjectId: queryDto.subjectId })
      .orderBy('entry.createdAt', 'ASC')
      .getMany();

    const entries = rows.map((row) => this.toInstructorGradeEntryItem(row));

    return {
      studentId: queryDto.studentId,
      subjectId: queryDto.subjectId,
      entries,
      totals: this.computeGradeTotals(entries),
    };
  }

  async getInstructorGradebook(
    instructorId: string,
    queryDto: InstructorGradebookQueryDto,
  ): Promise<InstructorGradebookResponse> {
    await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    const basePairsQuery = this.userRepository
      .createQueryBuilder('student')
      .innerJoin('student.role', 'role')
      .innerJoin(
        StudentProgramEntity,
        'studentProgram',
        'studentProgram.studentId = student.id',
      )
      .innerJoin(ProgramEntity, 'program', 'program.id = studentProgram.programId')
      .innerJoin(SubjectEntity, 'subject', 'subject.programId = program.id')
      .innerJoin(
        InstructorSubjectEntity,
        'instructorSubject',
        'instructorSubject.subjectId = subject.id AND instructorSubject.instructorId = :instructorId',
        { instructorId },
      )
      .where('role.name = :studentRoleName', { studentRoleName: RoleName.ESTUDIANTE })
      .andWhere('student.instructorId = :instructorId', { instructorId });

    if (queryDto.subjectId) {
      basePairsQuery.andWhere('subject.id = :subjectId', {
        subjectId: queryDto.subjectId,
      });
    }

    if (queryDto.search) {
      const search = `%${queryDto.search.trim().toLowerCase()}%`;
      basePairsQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(student.firstName) LIKE :search', { search })
            .orWhere('LOWER(student.lastName) LIKE :search', { search })
            .orWhere('LOWER(student.email) LIKE :search', { search })
            .orWhere('LOWER(subject.name) LIKE :search', { search })
            .orWhere('LOWER(subject.code) LIKE :search', { search })
            .orWhere('LOWER(program.name) LIKE :search', { search })
            .orWhere('LOWER(program.code) LIKE :search', { search });
        }),
      );
    }

    const countRow = await basePairsQuery
      .clone()
      .select("COUNT(DISTINCT CONCAT(student.id, ':', subject.id))", 'itemCount')
      .getRawOne<{ itemCount: string | number | null }>();

    const itemCount = Number(countRow?.itemCount ?? 0);

    if (itemCount === 0) {
      return {
        data: [],
        meta: new PageMetaDto({
          pageOptionsDto: queryDto,
          itemCount,
        }),
        summary: this.buildAcademicAverageSummary({
          totalItems: 0,
          gradedItems: 0,
          finalScoreSum: 0,
          totalPercentageSum: 0,
        }),
      };
    }

    const rows = await basePairsQuery
      .clone()
      .select('student.id', 'studentId')
      .addSelect('student.firstName', 'studentFirstName')
      .addSelect('student.lastName', 'studentLastName')
      .addSelect('student.email', 'studentEmail')
      .addSelect('student.documentType', 'studentDocumentType')
      .addSelect('student.documentNumber', 'studentDocumentNumber')
      .addSelect('program.id', 'programId')
      .addSelect('program.name', 'programName')
      .addSelect('program.code', 'programCode')
      .addSelect('subject.id', 'subjectId')
      .addSelect('subject.name', 'subjectName')
      .addSelect('subject.code', 'subjectCode')
      .groupBy('student.id')
      .addGroupBy('student.firstName')
      .addGroupBy('student.lastName')
      .addGroupBy('student.email')
      .addGroupBy('student.documentType')
      .addGroupBy('student.documentNumber')
      .addGroupBy('program.id')
      .addGroupBy('program.name')
      .addGroupBy('program.code')
      .addGroupBy('subject.id')
      .addGroupBy('subject.name')
      .addGroupBy('subject.code')
      .orderBy('program.name', 'ASC')
      .addOrderBy('subject.name', 'ASC')
      .addOrderBy('student.firstName', 'ASC')
      .addOrderBy('student.lastName', 'ASC')
      .offset(queryDto.skip)
      .limit(queryDto.take)
      .getRawMany<InstructorGradebookRawRow>();

    const summaryQuery = this.gradeEntryRepository
      .createQueryBuilder('entry')
      .innerJoin(UserEntity, 'student', 'student.id = entry.studentId')
      .innerJoin('student.role', 'role')
      .innerJoin(
        StudentProgramEntity,
        'studentProgram',
        'studentProgram.studentId = student.id AND studentProgram.programId = entry.programId',
      )
      .innerJoin(ProgramEntity, 'program', 'program.id = studentProgram.programId')
      .innerJoin(
        SubjectEntity,
        'subject',
        'subject.id = entry.subjectId AND subject.programId = program.id',
      )
      .innerJoin(
        InstructorSubjectEntity,
        'instructorSubject',
        'instructorSubject.subjectId = subject.id AND instructorSubject.instructorId = :instructorId',
        { instructorId },
      )
      .where('entry.instructorId = :instructorId', { instructorId })
      .andWhere('role.name = :studentRoleName', {
        studentRoleName: RoleName.ESTUDIANTE,
      })
      .andWhere('student.instructorId = :instructorId', { instructorId });

    if (queryDto.subjectId) {
      summaryQuery.andWhere('subject.id = :subjectId', {
        subjectId: queryDto.subjectId,
      });
    }

    if (queryDto.search) {
      const search = `%${queryDto.search.trim().toLowerCase()}%`;
      summaryQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(student.firstName) LIKE :search', { search })
            .orWhere('LOWER(student.lastName) LIKE :search', { search })
            .orWhere('LOWER(student.email) LIKE :search', { search })
            .orWhere('LOWER(subject.name) LIKE :search', { search })
            .orWhere('LOWER(subject.code) LIKE :search', { search })
            .orWhere('LOWER(program.name) LIKE :search', { search })
            .orWhere('LOWER(program.code) LIKE :search', { search });
        }),
      );
    }

    const summaryRaw = await summaryQuery
      .select(
        "COUNT(DISTINCT CONCAT(entry.studentId, ':', entry.subjectId))",
        'gradedItems',
      )
      .addSelect('COALESCE(SUM((entry.percentage / 100) * entry.score), 0)', 'finalScoreSum')
      .addSelect('COALESCE(SUM(entry.percentage), 0)', 'totalPercentageSum')
      .getRawOne<{
        gradedItems: string | number | null;
        finalScoreSum: string | number | null;
        totalPercentageSum: string | number | null;
      }>();

    const summary = this.buildAcademicAverageSummary({
      totalItems: itemCount,
      gradedItems: Number(summaryRaw?.gradedItems ?? 0),
      finalScoreSum: Number(summaryRaw?.finalScoreSum ?? 0),
      totalPercentageSum: Number(summaryRaw?.totalPercentageSum ?? 0),
    });

    if (rows.length === 0) {
      return {
        data: [],
        meta: new PageMetaDto({
          pageOptionsDto: queryDto,
          itemCount,
        }),
        summary,
      };
    }

    const studentIds = [...new Set(rows.map((row) => row.studentId))];
    const subjectIds = [...new Set(rows.map((row) => row.subjectId))];
    const allowedPairKeys = new Set(
      rows.map((row) => `${row.studentId}:${row.subjectId}`),
    );

    const entryRows = await this.gradeEntryRepository
      .createQueryBuilder('entry')
      .where('entry.instructorId = :instructorId', { instructorId })
      .andWhere('entry.studentId IN (:...studentIds)', { studentIds })
      .andWhere('entry.subjectId IN (:...subjectIds)', { subjectIds })
      .orderBy('entry.createdAt', 'ASC')
      .getMany();

    const entriesByPair = new Map<string, InstructorGradeEntryItem[]>();

    for (const entry of entryRows) {
      const key = `${entry.studentId}:${entry.subjectId}`;

      if (!allowedPairKeys.has(key)) {
        continue;
      }

      const currentEntries = entriesByPair.get(key) ?? [];
      currentEntries.push(this.toInstructorGradeEntryItem(entry));
      entriesByPair.set(key, currentEntries);
    }

    const data: InstructorGradebookRow[] = rows.map((row) => {
      const key = `${row.studentId}:${row.subjectId}`;
      const entries = entriesByPair.get(key) ?? [];
      const totals = this.computeGradeTotals(entries);

      return {
        studentId: row.studentId,
        studentName: `${row.studentFirstName} ${row.studentLastName}`.trim(),
        studentEmail: row.studentEmail,
        studentDocumentType: row.studentDocumentType,
        studentDocumentNumber: row.studentDocumentNumber,
        programId: row.programId,
        programName: row.programName,
        programCode: row.programCode,
        subjectId: row.subjectId,
        subjectName: row.subjectName,
        subjectCode: row.subjectCode,
        gradesCount: entries.length,
        totalPercentage: totals.totalPercentage,
        finalScore: totals.finalScore,
        activities: entries.map((entry) => ({
          title: entry.title,
          percentage: entry.percentage,
          score: entry.score,
          weightedScore: entry.weightedScore,
          observations: entry.observations,
        })),
      };
    });

    return {
      data,
      meta: new PageMetaDto({
        pageOptionsDto: queryDto,
        itemCount,
      }),
      summary,
    };
  }

  async getInstructorStudentsPage(
    instructorId: string,
    queryDto: InstructorStudentsQueryDto,
  ): Promise<PageDto<InstructorStudentPageItem>> {
    await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    let subjectProgramId: string | null = null;

    if (queryDto.subjectId) {
      const instructorSubject = await this.instructorSubjectRepository.findOne({
        where: {
          instructorId,
          subjectId: queryDto.subjectId,
        },
        relations: {
          subject: true,
        },
      });

      if (!instructorSubject) {
        throw new BadRequestException(
          'No puedes filtrar por una materia que no tienes asignada',
        );
      }

      subjectProgramId = instructorSubject.subject.programId;
    }

    const studentsQuery = this.userRepository
      .createQueryBuilder('student')
      .innerJoin('student.role', 'role')
      .where('role.name = :studentRoleName', { studentRoleName: RoleName.ESTUDIANTE })
      .andWhere('student.instructorId = :instructorId', { instructorId });

    if (typeof queryDto.isActive === 'boolean') {
      studentsQuery.andWhere('student.isActive = :isActive', {
        isActive: queryDto.isActive,
      });
    }

    if (queryDto.programId) {
      const programFilterSubquery = studentsQuery
        .subQuery()
        .select('1')
        .from(StudentProgramEntity, 'studentProgramFilter')
        .where('studentProgramFilter.studentId = student.id')
        .andWhere('studentProgramFilter.programId = :programId')
        .getQuery();

      studentsQuery.andWhere(`EXISTS ${programFilterSubquery}`, {
        programId: queryDto.programId,
      });
    }

    if (subjectProgramId) {
      const subjectFilterSubquery = studentsQuery
        .subQuery()
        .select('1')
        .from(StudentProgramEntity, 'studentProgramSubjectFilter')
        .where('studentProgramSubjectFilter.studentId = student.id')
        .andWhere('studentProgramSubjectFilter.programId = :subjectProgramId')
        .getQuery();

      studentsQuery.andWhere(`EXISTS ${subjectFilterSubquery}`, {
        subjectProgramId,
      });
    }

    const normalizedSearch = queryDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;

      studentsQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(student.firstName) LIKE :search', { search })
            .orWhere('LOWER(student.lastName) LIKE :search', { search })
            .orWhere('LOWER(student.email) LIKE :search', { search });
        }),
      );
    }

    studentsQuery
      .orderBy('student.firstName', 'ASC')
      .addOrderBy('student.lastName', 'ASC')
      .skip(queryDto.skip)
      .take(queryDto.take);

    const [students, itemCount] = await studentsQuery.getManyAndCount();

    if (students.length === 0) {
      return new PageDto(
        [],
        new PageMetaDto({
          pageOptionsDto: queryDto,
          itemCount,
        }),
      );
    }

    const studentIds = students.map((student) => student.id);

    const studentPrograms = await this.studentProgramRepository
      .createQueryBuilder('studentProgram')
      .leftJoinAndSelect('studentProgram.program', 'program')
      .where('studentProgram.studentId IN (:...studentIds)', { studentIds })
      .orderBy('program.name', 'ASC')
      .addOrderBy('program.code', 'ASC')
      .getMany();

    const programsByStudent = this.mapProgramsByStudent(studentPrograms);

    const instructorSubjects = await this.instructorSubjectRepository
      .createQueryBuilder('instructorSubject')
      .innerJoin('instructorSubject.subject', 'subject')
      .select('instructorSubject.subjectId', 'subjectId')
      .addSelect('subject.programId', 'programId')
      .where('instructorSubject.instructorId = :instructorId', { instructorId })
      .getRawMany<{ subjectId: string; programId: string }>();

    const subjectIdsByProgramId = new Map<string, Set<string>>();

    for (const row of instructorSubjects) {
      const currentSubjectIds = subjectIdsByProgramId.get(row.programId) ?? new Set<string>();
      currentSubjectIds.add(row.subjectId);
      subjectIdsByProgramId.set(row.programId, currentSubjectIds);
    }

    const gradeSummaryRows = await this.gradeEntryRepository
      .createQueryBuilder('entry')
      .select('entry.studentId', 'studentId')
      .addSelect('COUNT(entry.id)', 'gradeEntriesCount')
      .addSelect('MAX(entry.createdAt)', 'lastGradeAt')
      .where('entry.instructorId = :instructorId', { instructorId })
      .andWhere('entry.studentId IN (:...studentIds)', { studentIds })
      .groupBy('entry.studentId')
      .getRawMany<{
        studentId: string;
        gradeEntriesCount: string | number;
        lastGradeAt: Date | string | null;
      }>();

    const gradeSummaryByStudentId = new Map(
      gradeSummaryRows.map((row) => [row.studentId, row]),
    );

    const data: InstructorStudentPageItem[] = students.map((student) => {
      const programs = programsByStudent.get(student.id) ?? [];
      const programIds = new Set(programs.map((program) => program.id));
      const linkedSubjects = new Set<string>();

      for (const [programId, subjectIds] of subjectIdsByProgramId.entries()) {
        if (!programIds.has(programId)) {
          continue;
        }

        for (const subjectId of subjectIds) {
          linkedSubjects.add(subjectId);
        }
      }

      const gradeSummary = gradeSummaryByStudentId.get(student.id);

      return {
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        isActive: student.isActive,
        programs,
        linkedSubjectsCount: linkedSubjects.size,
        gradeEntriesCount: Number(gradeSummary?.gradeEntriesCount ?? 0),
        lastGradeAt: gradeSummary?.lastGradeAt ? new Date(gradeSummary.lastGradeAt) : null,
      };
    });

    return new PageDto(
      data,
      new PageMetaDto({
        pageOptionsDto: queryDto,
        itemCount,
      }),
    );
  }

  async getInstructorActivitiesPage(
    instructorId: string,
    queryDto: InstructorActivitiesQueryDto,
  ): Promise<PageDto<InstructorActivityPageItem>> {
    await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    if (queryDto.subjectId) {
      const isAssigned = await this.instructorSubjectRepository.findOne({
        where: {
          instructorId,
          subjectId: queryDto.subjectId,
        },
        select: {
          id: true,
        },
      });

      if (!isAssigned) {
        throw new BadRequestException(
          'No puedes consultar actividades de una materia no asignada',
        );
      }
    }

    const activitiesQuery = this.activityRepository
      .createQueryBuilder('activity')
      .innerJoinAndSelect('activity.subject', 'subject')
      .innerJoinAndSelect('activity.program', 'program')
      .where('activity.instructorId = :instructorId', { instructorId });

    if (queryDto.subjectId) {
      activitiesQuery.andWhere('activity.subjectId = :subjectId', {
        subjectId: queryDto.subjectId,
      });
    }

    if (queryDto.semester !== undefined) {
      activitiesQuery.andWhere('activity.semester = :semester', {
        semester: queryDto.semester,
      });
    }

    const normalizedSearch = queryDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;
      activitiesQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(activity.title) LIKE :search', { search })
            .orWhere('LOWER(activity.description) LIKE :search', { search })
            .orWhere('LOWER(subject.name) LIKE :search', { search })
            .orWhere('LOWER(subject.code) LIKE :search', { search })
            .orWhere('LOWER(program.name) LIKE :search', { search })
            .orWhere('LOWER(program.code) LIKE :search', { search });
        }),
      );
    }

    const itemCount = await activitiesQuery.clone().getCount();

    const rows = await activitiesQuery
      .orderBy('activity.createdAt', 'DESC')
      .addOrderBy('subject.name', 'ASC')
      .skip(queryDto.skip)
      .take(queryDto.take)
      .getMany();

    return new PageDto(
      rows.map((row) => this.toInstructorActivityPageItem(row)),
      new PageMetaDto({
        pageOptionsDto: queryDto,
        itemCount,
      }),
    );
  }

  async getStudentActivitiesPage(
    studentId: string,
    queryDto: StudentActivitiesQueryDto,
  ): Promise<PageDto<StudentActivityPageItem>> {
    const student = await this.findUserByRoleOrFail(
      studentId,
      RoleName.ESTUDIANTE,
      'Estudiante no encontrado',
    );

    if (!student.instructorId) {
      return new PageDto(
        [],
        new PageMetaDto({
          pageOptionsDto: queryDto,
          itemCount: 0,
        }),
      );
    }

    const studentProgramAssignments = await this.studentProgramRepository.find({
      where: { studentId },
      select: {
        programId: true,
      },
    });
    const assignedProgramIds = [
      ...new Set(studentProgramAssignments.map((assignment) => assignment.programId)),
    ];

    if (assignedProgramIds.length === 0) {
      return new PageDto(
        [],
        new PageMetaDto({
          pageOptionsDto: queryDto,
          itemCount: 0,
        }),
      );
    }

    if (queryDto.programId && !assignedProgramIds.includes(queryDto.programId)) {
      throw new BadRequestException(
        'No puedes consultar actividades de un programa no asignado',
      );
    }

    let programIds = queryDto.programId ? [queryDto.programId] : assignedProgramIds;

    if (queryDto.subjectId) {
      const subject = await this.subjectRepository.findOne({
        where: { id: queryDto.subjectId },
        select: {
          id: true,
          programId: true,
        },
      });

      if (!subject) {
        throw new NotFoundException('Materia no encontrada');
      }

      if (!assignedProgramIds.includes(subject.programId)) {
        throw new BadRequestException(
          'No puedes consultar actividades de una materia fuera de tus programas asignados',
        );
      }

      if (queryDto.programId && subject.programId !== queryDto.programId) {
        throw new BadRequestException(
          'La materia consultada no pertenece al programa filtrado',
        );
      }

      programIds = [subject.programId];
    }

    const activitiesQuery = this.activityRepository
      .createQueryBuilder('activity')
      .innerJoinAndSelect('activity.subject', 'subject')
      .innerJoinAndSelect('activity.program', 'program')
      .innerJoinAndSelect('activity.instructor', 'instructor')
      .where('activity.instructorId = :instructorId', {
        instructorId: student.instructorId,
      })
      .andWhere('activity.programId IN (:...programIds)', { programIds });

    if (queryDto.subjectId) {
      activitiesQuery.andWhere('activity.subjectId = :subjectId', {
        subjectId: queryDto.subjectId,
      });
    }

    if (queryDto.semester !== undefined) {
      activitiesQuery.andWhere('activity.semester = :semester', {
        semester: queryDto.semester,
      });
    }

    const normalizedSearch = queryDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;
      activitiesQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(activity.title) LIKE :search', { search })
            .orWhere('LOWER(activity.description) LIKE :search', { search })
            .orWhere('LOWER(subject.name) LIKE :search', { search })
            .orWhere('LOWER(subject.code) LIKE :search', { search })
            .orWhere('LOWER(program.name) LIKE :search', { search })
            .orWhere('LOWER(program.code) LIKE :search', { search });
        }),
      );
    }

    const itemCount = await activitiesQuery.clone().getCount();

    const rows = await activitiesQuery
      .orderBy('activity.createdAt', 'DESC')
      .addOrderBy('subject.name', 'ASC')
      .skip(queryDto.skip)
      .take(queryDto.take)
      .getMany();

    const activityIds = rows.map((row) => row.id);
    const submissionsByActivityId = new Map<string, ActivitySubmissionEntity>();
    const gradeEntryByActivityId = new Map<string, GradeEntryEntity>();

    if (activityIds.length > 0) {
      const [submissions, gradeEntries] = await Promise.all([
        this.activitySubmissionRepository.find({
          where: {
            studentId,
            activityId: In(activityIds),
          },
        }),
        this.gradeEntryRepository.find({
          where: {
            instructorId: student.instructorId,
            studentId,
            activityId: In(activityIds),
          },
        }),
      ]);

      for (const submission of submissions) {
        submissionsByActivityId.set(submission.activityId, submission);
      }

      for (const gradeEntry of gradeEntries) {
        if (!gradeEntry.activityId) {
          continue;
        }

        gradeEntryByActivityId.set(gradeEntry.activityId, gradeEntry);
      }
    }

    return new PageDto(
      rows.map((row) =>
        this.toStudentActivityPageItem(
          row,
          `${row.instructor.firstName} ${row.instructor.lastName}`.trim(),
          submissionsByActivityId.get(row.id) ?? null,
          gradeEntryByActivityId.get(row.id) ?? null,
        ),
      ),
      new PageMetaDto({
        pageOptionsDto: queryDto,
        itemCount,
      }),
    );
  }

  async getInstructorActivitySubmissionsPage(
    instructorId: string,
    activityId: string,
    queryDto: InstructorActivitySubmissionsQueryDto,
  ): Promise<PageDto<InstructorActivitySubmissionPageItem>> {
    await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    const activity = await this.activityRepository.findOne({
      where: {
        id: activityId,
        instructorId,
      },
    });

    if (!activity) {
      throw new NotFoundException('Actividad no encontrada');
    }

    const studentsQuery = this.userRepository
      .createQueryBuilder('student')
      .innerJoin('student.role', 'role')
      .innerJoin(
        StudentProgramEntity,
        'studentProgram',
        'studentProgram.studentId = student.id AND studentProgram.programId = :programId',
        { programId: activity.programId },
      )
      .leftJoin(
        ActivitySubmissionEntity,
        'submission',
        'submission.activityId = :activityId AND submission.studentId = student.id',
        { activityId },
      )
      .where('role.name = :studentRoleName', {
        studentRoleName: RoleName.ESTUDIANTE,
      })
      .andWhere('student.instructorId = :instructorId', { instructorId });

    const normalizedSearch = queryDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;
      studentsQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(student.firstName) LIKE :search', { search })
            .orWhere('LOWER(student.lastName) LIKE :search', { search })
            .orWhere('LOWER(student.email) LIKE :search', { search });
        }),
      );
    }

    if (queryDto.status === 'pending') {
      studentsQuery.andWhere('submission.id IS NULL');
    } else if (queryDto.status === 'submitted') {
      studentsQuery.andWhere('submission.status = :submittedStatus', {
        submittedStatus: 'submitted',
      });
    } else if (queryDto.status === 'reviewed') {
      studentsQuery.andWhere('submission.status = :reviewedStatus', {
        reviewedStatus: 'reviewed',
      });
    }

    const itemCount = await studentsQuery.clone().getCount();

    const rows = await studentsQuery
      .select('student.id', 'studentId')
      .addSelect('student.firstName', 'studentFirstName')
      .addSelect('student.lastName', 'studentLastName')
      .addSelect('student.email', 'studentEmail')
      .addSelect('submission.id', 'submissionId')
      .addSelect('submission.status', 'submissionStatus')
      .addSelect('submission.submissionText', 'submissionText')
      .addSelect('submission.attachmentUrl', 'attachmentUrl')
      .addSelect('submission.attachmentName', 'attachmentName')
      .addSelect('submission.teacherFeedback', 'teacherFeedback')
      .addSelect('submission.submittedAt', 'submittedAt')
      .addSelect('submission.reviewedAt', 'reviewedAt')
      .addSelect('submission.createdAt', 'submissionCreatedAt')
      .addSelect('submission.updatedAt', 'submissionUpdatedAt')
      .orderBy('student.firstName', 'ASC')
      .addOrderBy('student.lastName', 'ASC')
      .skip(queryDto.skip)
      .take(queryDto.take)
      .getRawMany<{
        studentId: string;
        studentFirstName: string;
        studentLastName: string;
        studentEmail: string;
        submissionId: string | null;
        submissionStatus: ActivitySubmissionEntity['status'] | null;
        submissionText: string | null;
        attachmentUrl: string | null;
        attachmentName: string | null;
        teacherFeedback: string | null;
        submittedAt: Date | string | null;
        reviewedAt: Date | string | null;
        submissionCreatedAt: Date | string | null;
        submissionUpdatedAt: Date | string | null;
      }>();

    const studentIds = rows.map((row) => row.studentId);
    const gradeEntryByStudentId = new Map<string, GradeEntryEntity>();

    if (studentIds.length > 0) {
      const gradeEntries = await this.gradeEntryRepository.find({
        where: {
          instructorId,
          activityId,
          studentId: In(studentIds),
        },
      });

      for (const gradeEntry of gradeEntries) {
        gradeEntryByStudentId.set(gradeEntry.studentId, gradeEntry);
      }
    }

    const data: InstructorActivitySubmissionPageItem[] = rows.map((row) => {
      const studentName = `${row.studentFirstName} ${row.studentLastName}`.trim();
      const linkedGradeEntry = gradeEntryByStudentId.get(row.studentId) ?? null;
      const submission =
        row.submissionId && row.submissionCreatedAt && row.submissionUpdatedAt
          ? {
              id: row.submissionId,
              status: this.toSubmissionStatus(row.submissionStatus ?? 'submitted'),
              submissionText: row.submissionText ?? null,
              attachmentUrl: row.attachmentUrl ?? null,
              attachmentName: row.attachmentName ?? null,
              teacherFeedback: row.teacherFeedback ?? null,
              grade: linkedGradeEntry
                ? this.toActivitySubmissionGradeItem(linkedGradeEntry)
                : null,
              submittedAt: this.toDateOrNull(row.submittedAt),
              reviewedAt: this.toDateOrNull(row.reviewedAt),
              createdAt: this.toDateOrNull(row.submissionCreatedAt) ?? new Date(),
              updatedAt: this.toDateOrNull(row.submissionUpdatedAt) ?? new Date(),
            }
          : null;

      return {
        studentId: row.studentId,
        studentName,
        studentEmail: row.studentEmail,
        status: submission?.status ?? 'pending',
        submission,
      };
    });

    return new PageDto(
      data,
      new PageMetaDto({
        pageOptionsDto: queryDto,
        itemCount,
      }),
    );
  }

  async reviewInstructorActivitySubmission(
    instructorId: string,
    activityId: string,
    studentId: string,
    reviewInstructorActivitySubmissionDto: ReviewInstructorActivitySubmissionDto,
  ): Promise<ActivitySubmissionItem> {
    await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    const activity = await this.activityRepository
      .createQueryBuilder('activity')
      .innerJoinAndSelect('activity.subject', 'subject')
      .where('activity.id = :activityId', { activityId })
      .andWhere('activity.instructorId = :instructorId', { instructorId })
      .getOne();

    if (!activity) {
      throw new NotFoundException('Actividad no encontrada');
    }

    const student = await this.userRepository
      .createQueryBuilder('student')
      .innerJoin('student.role', 'role')
      .innerJoin(
        StudentProgramEntity,
        'studentProgram',
        'studentProgram.studentId = student.id AND studentProgram.programId = :programId',
        { programId: activity.programId },
      )
      .where('student.id = :studentId', { studentId })
      .andWhere('role.name = :studentRoleName', {
        studentRoleName: RoleName.ESTUDIANTE,
      })
      .andWhere('student.instructorId = :instructorId', { instructorId })
      .getOne();

    if (!student) {
      throw new BadRequestException(
        'Solo puedes revisar entregas de estudiantes asignados a tu cuenta y programa',
      );
    }

    const submission = await this.activitySubmissionRepository.findOne({
      where: {
        activityId,
        studentId,
      },
    });

    if (!submission) {
      throw new NotFoundException(
        'El estudiante aún no ha enviado una entrega para esta actividad',
      );
    }

    const hasScore = typeof reviewInstructorActivitySubmissionDto.score === 'number';
    const hasPercentage =
      typeof reviewInstructorActivitySubmissionDto.percentage === 'number';
    const shouldPersistGrade = hasScore || hasPercentage;

    if (hasScore !== hasPercentage) {
      throw new BadRequestException(
        'Para calificar la actividad debes enviar nota y porcentaje.',
      );
    }

    submission.status = 'reviewed';
    submission.teacherFeedback = this.normalizeOptionalText(
      reviewInstructorActivitySubmissionDto.teacherFeedback,
    );
    submission.reviewedAt = new Date();

    const savedSubmission = await this.activitySubmissionRepository.save(submission);

    let linkedGradeEntry = await this.gradeEntryRepository.findOne({
      where: {
        instructorId,
        studentId,
        activityId,
      },
    });

    if (shouldPersistGrade && hasScore && hasPercentage) {
      const gradeScore = reviewInstructorActivitySubmissionDto.score as number;
      const gradePercentage = reviewInstructorActivitySubmissionDto.percentage as number;
      const normalizedObservations = this.normalizeOptionalText(
        reviewInstructorActivitySubmissionDto.observations,
      );
      const isUpdatingExistingGrade = Boolean(linkedGradeEntry);

      await this.ensurePercentageLimit(
        instructorId,
        studentId,
        activity.subjectId,
        gradePercentage,
        linkedGradeEntry?.id,
      );

      linkedGradeEntry = this.gradeEntryRepository.create({
        ...(linkedGradeEntry ?? {}),
        instructorId,
        studentId,
        programId: activity.programId,
        subjectId: activity.subjectId,
        activityId,
        title: activity.title,
        score: gradeScore,
        percentage: gradePercentage,
        observations: normalizedObservations,
      });

      linkedGradeEntry = await this.gradeEntryRepository.save(linkedGradeEntry);

      await this.notifyStudentGradePublished(linkedGradeEntry, isUpdatingExistingGrade);
    } else if (
      typeof reviewInstructorActivitySubmissionDto.observations === 'string' &&
      linkedGradeEntry
    ) {
      linkedGradeEntry.observations = this.normalizeOptionalText(
        reviewInstructorActivitySubmissionDto.observations,
      );
      linkedGradeEntry = await this.gradeEntryRepository.save(linkedGradeEntry);
      await this.notifyStudentGradePublished(linkedGradeEntry, true);
    }

    const hasFeedback = Boolean(savedSubmission.teacherFeedback);
    const hasLinkedGrade = Boolean(linkedGradeEntry);

    await this.notificationsService.createOne({
      userId: student.id,
      type: 'activity_reviewed',
      title: `Actividad revisada: ${activity.title}`,
      message: hasFeedback
        ? hasLinkedGrade
          ? `Tu entrega en ${activity.subject.code} - ${activity.subject.name} fue revisada y calificada. Revisa la retroalimentación del instructor.`
          : `Tu entrega en ${activity.subject.code} - ${activity.subject.name} fue revisada. Revisa la retroalimentación del instructor.`
        : hasLinkedGrade
          ? `Tu entrega en ${activity.subject.code} - ${activity.subject.name} fue revisada y calificada por tu instructor.`
          : `Tu entrega en ${activity.subject.code} - ${activity.subject.name} fue revisada por tu instructor.`,
      metadata: {
        activityId,
        studentId,
        subjectId: activity.subjectId,
        programId: activity.programId,
        submissionId: savedSubmission.id,
        reviewedAt: savedSubmission.reviewedAt?.toISOString() ?? null,
        gradeEntryId: linkedGradeEntry?.id ?? null,
        score: linkedGradeEntry ? Number(linkedGradeEntry.score) : null,
        percentage: linkedGradeEntry ? Number(linkedGradeEntry.percentage) : null,
      },
    });

    return this.toActivitySubmissionItem(savedSubmission, linkedGradeEntry);
  }

  async getStudentProgramsPage(
    studentId: string,
    queryDto: StudentProgramsQueryDto,
  ): Promise<PageDto<StudentProgramPageItem>> {
    await this.findUserByRoleOrFail(
      studentId,
      RoleName.ESTUDIANTE,
      'Estudiante no encontrado',
    );

    const programsQuery = this.studentProgramRepository
      .createQueryBuilder('studentProgram')
      .innerJoinAndSelect('studentProgram.program', 'program')
      .where('studentProgram.studentId = :studentId', { studentId });

    if (typeof queryDto.isActive === 'boolean') {
      programsQuery.andWhere('program.isActive = :isActive', {
        isActive: queryDto.isActive,
      });
    }

    const normalizedSearch = queryDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;
      programsQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(program.name) LIKE :search', { search })
            .orWhere('LOWER(program.code) LIKE :search', { search })
            .orWhere('LOWER(program.description) LIKE :search', { search });
        }),
      );
    }

    programsQuery
      .orderBy('program.name', 'ASC')
      .addOrderBy('program.code', 'ASC')
      .skip(queryDto.skip)
      .take(queryDto.take);

    const [programAssignments, itemCount] = await programsQuery.getManyAndCount();

    if (programAssignments.length === 0) {
      return new PageDto(
        [],
        new PageMetaDto({
          pageOptionsDto: queryDto,
          itemCount,
        }),
      );
    }

    const programIds = programAssignments.map((assignment) => assignment.programId);

    const subjectCountRows = await this.subjectRepository
      .createQueryBuilder('subject')
      .select('subject.programId', 'programId')
      .addSelect('COUNT(subject.id)', 'subjectsCount')
      .where('subject.programId IN (:...programIds)', { programIds })
      .groupBy('subject.programId')
      .getRawMany<{ programId: string; subjectsCount: string | number }>();

    const subjectCountByProgramId = new Map(
      subjectCountRows.map((row) => [row.programId, Number(row.subjectsCount)]),
    );

    const programSubjectScoreRows = await this.gradeEntryRepository
      .createQueryBuilder('entry')
      .select('entry.programId', 'programId')
      .addSelect('entry.subjectId', 'subjectId')
      .addSelect('COALESCE(SUM((entry.percentage / 100) * entry.score), 0)', 'subjectFinalScore')
      .where('entry.studentId = :studentId', { studentId })
      .andWhere('entry.programId IN (:...programIds)', { programIds })
      .groupBy('entry.programId')
      .addGroupBy('entry.subjectId')
      .getRawMany<{
        programId: string;
        subjectId: string;
        subjectFinalScore: string | number;
      }>();

    const scoreAccumulatorByProgramId = new Map<
      string,
      { gradedSubjectsCount: number; finalScoreSum: number }
    >();

    for (const row of programSubjectScoreRows) {
      const current = scoreAccumulatorByProgramId.get(row.programId) ?? {
        gradedSubjectsCount: 0,
        finalScoreSum: 0,
      };

      current.gradedSubjectsCount += 1;
      current.finalScoreSum += Number(row.subjectFinalScore ?? 0);
      scoreAccumulatorByProgramId.set(row.programId, current);
    }

    const data: StudentProgramPageItem[] = programAssignments.map((assignment) => {
      const scoreAccumulator = scoreAccumulatorByProgramId.get(assignment.programId);
      const gradedSubjectsCount = scoreAccumulator?.gradedSubjectsCount ?? 0;

      return {
        programId: assignment.program.id,
        programName: assignment.program.name,
        programCode: assignment.program.code,
        programDescription: assignment.program.description,
        isActive: assignment.program.isActive,
        subjectsCount: subjectCountByProgramId.get(assignment.programId) ?? 0,
        gradedSubjectsCount,
        finalScore:
          gradedSubjectsCount > 0
            ? this.roundNumber(scoreAccumulator!.finalScoreSum / gradedSubjectsCount)
            : 0,
      };
    });

    return new PageDto(
      data,
      new PageMetaDto({
        pageOptionsDto: queryDto,
        itemCount,
      }),
    );
  }

  async getStudentSubjectsPage(
    studentId: string,
    queryDto: StudentSubjectsQueryDto,
  ): Promise<PageDto<StudentSubjectPageItem>> {
    await this.findUserByRoleOrFail(
      studentId,
      RoleName.ESTUDIANTE,
      'Estudiante no encontrado',
    );

    const studentProgramAssignments = await this.studentProgramRepository.find({
      where: { studentId },
    });

    if (studentProgramAssignments.length === 0) {
      return new PageDto(
        [],
        new PageMetaDto({
          pageOptionsDto: queryDto,
          itemCount: 0,
        }),
      );
    }

    const assignedProgramIds = new Set(
      studentProgramAssignments.map((assignment) => assignment.programId),
    );

    if (queryDto.programId && !assignedProgramIds.has(queryDto.programId)) {
      throw new BadRequestException(
        'No puedes consultar materias de un programa no asignado',
      );
    }

    const programIds = queryDto.programId
      ? [queryDto.programId]
      : [...assignedProgramIds];

    const subjectsQuery = this.subjectRepository
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.program', 'program')
      .where('subject.programId IN (:...programIds)', { programIds });

    if (typeof queryDto.isActive === 'boolean') {
      subjectsQuery.andWhere('subject.isActive = :isActive', {
        isActive: queryDto.isActive,
      });
    }

    const normalizedSearch = queryDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;
      subjectsQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(subject.name) LIKE :search', { search })
            .orWhere('LOWER(subject.code) LIKE :search', { search })
            .orWhere('LOWER(subject.description) LIKE :search', { search })
            .orWhere('LOWER(program.name) LIKE :search', { search })
            .orWhere('LOWER(program.code) LIKE :search', { search });
        }),
      );
    }

    subjectsQuery
      .orderBy('program.name', 'ASC')
      .addOrderBy('subject.name', 'ASC')
      .skip(queryDto.skip)
      .take(queryDto.take);

    const [subjects, itemCount] = await subjectsQuery.getManyAndCount();

    if (subjects.length === 0) {
      return new PageDto(
        [],
        new PageMetaDto({
          pageOptionsDto: queryDto,
          itemCount,
        }),
      );
    }

    const subjectIds = subjects.map((subject) => subject.id);

    const gradeSummaryRows = await this.gradeEntryRepository
      .createQueryBuilder('entry')
      .select('entry.subjectId', 'subjectId')
      .addSelect('COUNT(entry.id)', 'gradesCount')
      .addSelect('COALESCE(SUM(entry.percentage), 0)', 'totalPercentage')
      .addSelect('COALESCE(SUM((entry.percentage / 100) * entry.score), 0)', 'finalScore')
      .addSelect('MAX(entry.createdAt)', 'lastActivityAt')
      .where('entry.studentId = :studentId', { studentId })
      .andWhere('entry.subjectId IN (:...subjectIds)', { subjectIds })
      .groupBy('entry.subjectId')
      .getRawMany<{
        subjectId: string;
        gradesCount: string | number;
        totalPercentage: string | number;
        finalScore: string | number;
        lastActivityAt: Date | string | null;
      }>();

    const gradeSummaryBySubjectId = new Map(
      gradeSummaryRows.map((row) => [row.subjectId, row]),
    );

    const data: StudentSubjectPageItem[] = subjects.map((subject) => {
      const gradeSummary = gradeSummaryBySubjectId.get(subject.id);

      return {
        subjectId: subject.id,
        subjectName: subject.name,
        subjectCode: subject.code,
        subjectDescription: subject.description,
        isActive: subject.isActive,
        programId: subject.program.id,
        programName: subject.program.name,
        programCode: subject.program.code,
        gradesCount: Number(gradeSummary?.gradesCount ?? 0),
        totalPercentage: this.roundNumber(Number(gradeSummary?.totalPercentage ?? 0)),
        finalScore: this.roundNumber(Number(gradeSummary?.finalScore ?? 0)),
        lastActivityAt: gradeSummary?.lastActivityAt
          ? new Date(gradeSummary.lastActivityAt)
          : null,
      };
    });

    return new PageDto(
      data,
      new PageMetaDto({
        pageOptionsDto: queryDto,
        itemCount,
      }),
    );
  }

  async getStudentSubjectActivitiesPage(
    studentId: string,
    queryDto: StudentSubjectActivitiesQueryDto,
  ): Promise<StudentSubjectActivitiesResponse> {
    await this.findUserByRoleOrFail(
      studentId,
      RoleName.ESTUDIANTE,
      'Estudiante no encontrado',
    );

    const subject = await this.subjectRepository
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.program', 'program')
      .where('subject.id = :subjectId', { subjectId: queryDto.subjectId })
      .getOne();

    if (!subject) {
      throw new NotFoundException('Materia no encontrada');
    }

    const studentProgramAssignment = await this.studentProgramRepository.findOne({
      where: {
        studentId,
        programId: subject.programId,
      },
      select: {
        id: true,
      },
    });

    if (!studentProgramAssignment) {
      throw new BadRequestException(
        'No puedes consultar notas de una materia que no está en tus programas asignados',
      );
    }

    const activitiesQuery = this.gradeEntryRepository
      .createQueryBuilder('entry')
      .where('entry.studentId = :studentId', { studentId })
      .andWhere('entry.subjectId = :subjectId', { subjectId: queryDto.subjectId });

    const normalizedSearch = queryDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;

      activitiesQuery.andWhere(
        new Brackets((queryBuilder) => {
          queryBuilder
            .where('LOWER(entry.title) LIKE :search', { search })
            .orWhere('LOWER(entry.observations) LIKE :search', { search });
        }),
      );
    }

    activitiesQuery
      .orderBy('entry.createdAt', 'DESC')
      .addOrderBy('entry.title', 'ASC')
      .skip(queryDto.skip)
      .take(queryDto.take);

    const [rows, itemCount] = await activitiesQuery.getManyAndCount();

    const totalsRaw = await this.gradeEntryRepository
      .createQueryBuilder('entry')
      .select('COUNT(entry.id)', 'gradesCount')
      .addSelect('COALESCE(SUM(entry.percentage), 0)', 'totalPercentage')
      .addSelect('COALESCE(SUM((entry.percentage / 100) * entry.score), 0)', 'finalScore')
      .where('entry.studentId = :studentId', { studentId })
      .andWhere('entry.subjectId = :subjectId', { subjectId: queryDto.subjectId })
      .getRawOne<{
        gradesCount: string | number | null;
        totalPercentage: string | number | null;
        finalScore: string | number | null;
      }>();

    const meta = new PageMetaDto({
      pageOptionsDto: queryDto,
      itemCount,
    });

    return {
      subject: {
        id: subject.id,
        name: subject.name,
        code: subject.code,
        description: subject.description,
        programId: subject.program.id,
        programName: subject.program.name,
        programCode: subject.program.code,
      },
      totals: {
        gradesCount: Number(totalsRaw?.gradesCount ?? 0),
        totalPercentage: this.roundNumber(Number(totalsRaw?.totalPercentage ?? 0)),
        finalScore: this.roundNumber(Number(totalsRaw?.finalScore ?? 0)),
      },
      data: rows.map((entry) => {
        const mappedEntry = this.toInstructorGradeEntryItem(entry);

        return {
          id: mappedEntry.id,
          title: mappedEntry.title,
          percentage: mappedEntry.percentage,
          score: mappedEntry.score,
          weightedScore: mappedEntry.weightedScore,
          observations: mappedEntry.observations,
          createdAt: mappedEntry.createdAt,
        };
      }),
      meta,
    };
  }

  async getStudentGradebook(
    studentId: string,
    queryDto: StudentGradebookQueryDto,
  ): Promise<StudentGradebookResponse> {
    await this.findUserByRoleOrFail(
      studentId,
      RoleName.ESTUDIANTE,
      'Estudiante no encontrado',
    );

    const assignedPrograms = await this.getProgramsForStudent(studentId);

    if (assignedPrograms.length === 0) {
      return {
        programs: [],
        summary: this.buildAcademicAverageSummary({
          totalItems: 0,
          gradedItems: 0,
          finalScoreSum: 0,
          totalPercentageSum: 0,
        }),
      };
    }

    const assignedProgramIds = new Set(assignedPrograms.map((program) => program.id));

    if (queryDto.programId && !assignedProgramIds.has(queryDto.programId)) {
      throw new BadRequestException(
        'No puedes consultar calificaciones de un programa no asignado',
      );
    }

    const programsToInclude = queryDto.programId
      ? assignedPrograms.filter((program) => program.id === queryDto.programId)
      : assignedPrograms;

    if (programsToInclude.length === 0) {
      return {
        programs: [],
        summary: this.buildAcademicAverageSummary({
          totalItems: 0,
          gradedItems: 0,
          finalScoreSum: 0,
          totalPercentageSum: 0,
        }),
      };
    }

    const programIds = programsToInclude.map((program) => program.id);
    const subjectIds = programsToInclude
      .flatMap((program) => program.subjects.map((subject) => subject.id))
      .filter((value, index, array) => array.indexOf(value) === index);

    const gradeEntries =
      subjectIds.length === 0
        ? []
        : await this.gradeEntryRepository
            .createQueryBuilder('entry')
            .where('entry.studentId = :studentId', { studentId })
            .andWhere('entry.programId IN (:...programIds)', { programIds })
            .andWhere('entry.subjectId IN (:...subjectIds)', { subjectIds })
            .orderBy('entry.createdAt', 'ASC')
            .getMany();

    const entriesBySubject = new Map<string, InstructorGradeEntryItem[]>();

    for (const entry of gradeEntries) {
      const currentEntries = entriesBySubject.get(entry.subjectId) ?? [];
      currentEntries.push(this.toInstructorGradeEntryItem(entry));
      entriesBySubject.set(entry.subjectId, currentEntries);
    }

    const programs = programsToInclude
      .map((program) => {
        const subjects = [...program.subjects]
          .sort((left, right) => {
            const codeComparison = left.code.localeCompare(right.code, 'es', {
              numeric: true,
            });
            if (codeComparison !== 0) {
              return codeComparison;
            }

            return left.name.localeCompare(right.name, 'es');
          })
          .map((subject) => {
            const entries = entriesBySubject.get(subject.id) ?? [];
            const totals = this.computeGradeTotals(entries);

            return {
              subjectId: subject.id,
              subjectName: subject.name,
              subjectCode: subject.code,
              subjectDescription: subject.description,
              isActive: subject.isActive,
              gradesCount: entries.length,
              totalPercentage: totals.totalPercentage,
              finalScore: totals.finalScore,
              activities: entries.map((entry) => ({
                title: entry.title,
                percentage: entry.percentage,
                score: entry.score,
                weightedScore: entry.weightedScore,
                observations: entry.observations,
              })),
            };
          });

        return {
          programId: program.id,
          programName: program.name,
          programCode: program.code,
          subjects,
        };
      })
      .sort((left, right) => {
        const codeComparison = left.programCode.localeCompare(right.programCode, 'es', {
          numeric: true,
        });
        if (codeComparison !== 0) {
          return codeComparison;
        }

        return left.programName.localeCompare(right.programName, 'es');
      });

    const allSubjects = programs.flatMap((program) => program.subjects);
    const totalItems = allSubjects.length;
    const gradedItems = allSubjects.filter((subject) => subject.gradesCount > 0).length;
    const finalScoreSum = allSubjects.reduce(
      (accumulator, subject) => accumulator + subject.finalScore,
      0,
    );
    const totalPercentageSum = allSubjects.reduce(
      (accumulator, subject) => accumulator + subject.totalPercentage,
      0,
    );

    return {
      programs,
      summary: this.buildAcademicAverageSummary({
        totalItems,
        gradedItems,
        finalScoreSum,
        totalPercentageSum,
      }),
    };
  }

  async createInstructorActivity(
    instructorId: string,
    createInstructorActivityDto: CreateInstructorActivityDto,
    attachment?: ActivityAttachmentInput,
  ): Promise<InstructorActivityPageItem> {
    const instructor = await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    const instructorSubject = await this.instructorSubjectRepository.findOne({
      where: {
        instructorId,
        subjectId: createInstructorActivityDto.subjectId,
      },
      relations: {
        subject: {
          program: true,
        },
      },
    });

    if (!instructorSubject) {
      throw new BadRequestException(
        'Solo puedes crear actividades en materias que tienes asignadas',
      );
    }

    const title = createInstructorActivityDto.title.trim();

    if (!title) {
      throw new BadRequestException('El título de la actividad es obligatorio');
    }

    const activity = this.activityRepository.create({
      instructorId,
      programId: instructorSubject.subject.programId,
      subjectId: instructorSubject.subject.id,
      title,
      description: this.normalizeOptionalText(createInstructorActivityDto.description),
      semester: createInstructorActivityDto.semester,
      percentage: createInstructorActivityDto.percentage,
      dueDate: createInstructorActivityDto.dueDate ?? null,
      attachmentUrl: attachment?.attachmentUrl ?? null,
      attachmentName: attachment?.attachmentName ?? null,
      attachmentMimeType: attachment?.attachmentMimeType ?? null,
      attachmentSize: attachment?.attachmentSize ?? null,
    });

    const savedActivity = await this.activityRepository.save(activity);
    const activityWithRelations = await this.activityRepository.findOne({
      where: { id: savedActivity.id },
      relations: {
        subject: true,
        program: true,
      },
    });

    if (!activityWithRelations) {
      throw new NotFoundException('No fue posible recuperar la actividad creada');
    }

    const targetStudents = await this.userRepository
      .createQueryBuilder('student')
      .innerJoin('student.role', 'role')
      .innerJoin(
        StudentProgramEntity,
        'studentProgram',
        'studentProgram.studentId = student.id AND studentProgram.programId = :programId',
        { programId: activityWithRelations.programId },
      )
      .where('role.name = :studentRoleName', {
        studentRoleName: RoleName.ESTUDIANTE,
      })
      .andWhere('student.instructorId = :instructorId', { instructorId })
      .andWhere('student.isActive = :isActive', { isActive: true })
      .orderBy('student.firstName', 'ASC')
      .addOrderBy('student.lastName', 'ASC')
      .getMany();

    if (targetStudents.length > 0) {
      const instructorName = `${instructor.firstName} ${instructor.lastName}`.trim();
      const dueDateText = activityWithRelations.dueDate
        ? this.formatDateForText(activityWithRelations.dueDate)
        : null;
      const notificationTitle = `Nueva actividad: ${activityWithRelations.title}`;
      const notificationMessage = dueDateText
        ? `${instructorName} publicó una actividad en ${activityWithRelations.subject.code} - ${activityWithRelations.subject.name}. Fecha límite: ${dueDateText}.`
        : `${instructorName} publicó una actividad en ${activityWithRelations.subject.code} - ${activityWithRelations.subject.name}.`;

      await this.notificationsService.createMany(
        targetStudents.map((student) => ({
          userId: student.id,
          type: 'activity_created',
          title: notificationTitle,
          message: notificationMessage,
          metadata: {
            activityId: activityWithRelations.id,
            subjectId: activityWithRelations.subjectId,
            programId: activityWithRelations.programId,
            dueDate: activityWithRelations.dueDate?.toISOString() ?? null,
            instructorId,
          },
        })),
      );

      void Promise.allSettled(
        targetStudents.map((student) =>
          this.mailService.sendNewActivityNotificationEmail({
            email: student.email,
            firstName: student.firstName,
            instructorName,
            activityTitle: activityWithRelations.title,
            activityDescription: activityWithRelations.description,
            subjectCode: activityWithRelations.subject.code,
            subjectName: activityWithRelations.subject.name,
            programCode: activityWithRelations.program.code,
            programName: activityWithRelations.program.name,
            dueDate: activityWithRelations.dueDate,
          }),
        ),
      )
        .then((results) => {
          const rejected = results.filter((result) => result.status === 'rejected');
          if (rejected.length > 0) {
            this.logger.warn(
              `No se pudieron enviar ${rejected.length} correos de actividad creada.`,
            );
          }
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : String(error);
          this.logger.warn(
            `Error inesperado enviando correos de actividad creada: ${message}`,
          );
        });
    }

    return this.toInstructorActivityPageItem(activityWithRelations);
  }

  async submitStudentActivity(
    studentId: string,
    activityId: string,
    submitStudentActivityDto: SubmitStudentActivityDto,
    uploadedAttachment?: {
      attachmentUrl: string;
      attachmentName: string;
    },
  ): Promise<ActivitySubmissionItem> {
    const student = await this.findUserByRoleOrFail(
      studentId,
      RoleName.ESTUDIANTE,
      'Estudiante no encontrado',
    );

    if (!student.instructorId) {
      throw new BadRequestException(
        'Tu cuenta no tiene instructor asignado para entregar actividades',
      );
    }

    const activity = await this.activityRepository
      .createQueryBuilder('activity')
      .innerJoinAndSelect('activity.program', 'program')
      .innerJoinAndSelect('activity.subject', 'subject')
      .where('activity.id = :activityId', { activityId })
      .getOne();

    if (!activity) {
      throw new NotFoundException('Actividad no encontrada');
    }

    if (activity.instructorId !== student.instructorId) {
      throw new BadRequestException(
        'No puedes entregar una actividad que no esté asignada por tu instructor',
      );
    }

    const studentProgramAssignment = await this.studentProgramRepository.findOne({
      where: {
        studentId,
        programId: activity.programId,
      },
      select: {
        id: true,
      },
    });

    if (!studentProgramAssignment) {
      throw new BadRequestException(
        'No puedes entregar actividades de un programa no asignado',
      );
    }

    const submissionText = this.normalizeOptionalText(
      submitStudentActivityDto.submissionText,
    );
    const attachmentUrlFromForm = this.normalizeOptionalText(
      submitStudentActivityDto.attachmentUrl,
    );
    const attachmentNameFromForm = this.normalizeOptionalText(
      submitStudentActivityDto.attachmentName,
    );
    const uploadedAttachmentUrl = this.normalizeOptionalText(
      uploadedAttachment?.attachmentUrl,
    );
    const uploadedAttachmentName = this.normalizeOptionalText(
      uploadedAttachment?.attachmentName,
    );
    const attachmentUrl = uploadedAttachmentUrl ?? attachmentUrlFromForm;
    const attachmentName = attachmentNameFromForm ?? uploadedAttachmentName;

    if (!submissionText && !attachmentUrl) {
      throw new BadRequestException(
        'Debes enviar una descripción, un enlace o un archivo de evidencia para entregar la actividad',
      );
    }

    const now = new Date();
    const existingSubmission = await this.activitySubmissionRepository.findOne({
      where: {
        activityId,
        studentId,
      },
    });

    const rowToSave = existingSubmission
      ? {
          ...existingSubmission,
          status: 'submitted' as const,
          submissionText,
          attachmentUrl,
          attachmentName,
          teacherFeedback: null,
          reviewedAt: null,
          submittedAt: now,
        }
      : this.activitySubmissionRepository.create({
          activityId,
          studentId,
          instructorId: activity.instructorId,
          programId: activity.programId,
          subjectId: activity.subjectId,
          status: 'submitted',
          submissionText,
          attachmentUrl,
          attachmentName,
          teacherFeedback: null,
          reviewedAt: null,
          submittedAt: now,
        });

    const savedSubmission = await this.activitySubmissionRepository.save(rowToSave);

    await this.gradeEntryRepository.delete({
      instructorId: activity.instructorId,
      studentId,
      activityId,
    });

    const studentName = `${student.firstName} ${student.lastName}`.trim();
    const notificationTitle = existingSubmission
      ? `Entrega actualizada: ${activity.title}`
      : `Nueva entrega: ${activity.title}`;
    const notificationMessage = existingSubmission
      ? `${studentName} actualizó su entrega en ${activity.subject.code} - ${activity.subject.name}.`
      : `${studentName} entregó la actividad en ${activity.subject.code} - ${activity.subject.name}.`;

    await this.notificationsService.createOne({
      userId: activity.instructorId,
      type: 'activity_submitted',
      title: notificationTitle,
      message: notificationMessage,
      metadata: {
        activityId: activity.id,
        studentId: student.id,
        subjectId: activity.subjectId,
        programId: activity.programId,
        submissionId: savedSubmission.id,
      },
    });

    return this.toActivitySubmissionItem(savedSubmission, null);
  }

  async createInstructorGradeEntry(
    instructorId: string,
    createInstructorGradeEntryDto: CreateInstructorGradeEntryDto,
  ): Promise<InstructorGradeEntryItem> {
    const { subjectProgramId } = await this.assertInstructorCanManageGrade(
      instructorId,
      createInstructorGradeEntryDto.studentId,
      createInstructorGradeEntryDto.subjectId,
    );

    await this.ensurePercentageLimit(
      instructorId,
      createInstructorGradeEntryDto.studentId,
      createInstructorGradeEntryDto.subjectId,
      createInstructorGradeEntryDto.percentage,
    );

    const title = createInstructorGradeEntryDto.title.trim();

    if (!title) {
      throw new BadRequestException('El nombre de la nota es obligatorio');
    }

    const entry = this.gradeEntryRepository.create({
      instructorId,
      studentId: createInstructorGradeEntryDto.studentId,
      subjectId: createInstructorGradeEntryDto.subjectId,
      programId: subjectProgramId,
      title,
      percentage: createInstructorGradeEntryDto.percentage,
      score: createInstructorGradeEntryDto.score,
      observations: this.normalizeOptionalText(
        createInstructorGradeEntryDto.observations,
      ),
    });

    const saved = await this.gradeEntryRepository.save(entry);

    await this.notifyStudentGradePublished(saved, false);

    return this.toInstructorGradeEntryItem(saved);
  }

  async updateInstructorGradeEntry(
    instructorId: string,
    entryId: string,
    updateInstructorGradeEntryDto: UpdateInstructorGradeEntryDto,
  ): Promise<InstructorGradeEntryItem> {
    const entry = await this.getGradeEntryOrFail(instructorId, entryId);

    if (typeof updateInstructorGradeEntryDto.title === 'string') {
      const title = updateInstructorGradeEntryDto.title.trim();

      if (!title) {
        throw new BadRequestException('El nombre de la nota es obligatorio');
      }

      entry.title = title;
    }

    if (typeof updateInstructorGradeEntryDto.percentage === 'number') {
      await this.ensurePercentageLimit(
        instructorId,
        entry.studentId,
        entry.subjectId,
        updateInstructorGradeEntryDto.percentage,
        entry.id,
      );
      entry.percentage = updateInstructorGradeEntryDto.percentage;
    }

    if (typeof updateInstructorGradeEntryDto.score === 'number') {
      entry.score = updateInstructorGradeEntryDto.score;
    }

    if (typeof updateInstructorGradeEntryDto.observations === 'string') {
      entry.observations = this.normalizeOptionalText(
        updateInstructorGradeEntryDto.observations,
      );
    }

    const saved = await this.gradeEntryRepository.save(entry);

    await this.notifyStudentGradePublished(saved, true);

    return this.toInstructorGradeEntryItem(saved);
  }

  async deleteInstructorGradeEntry(
    instructorId: string,
    entryId: string,
  ): Promise<{ deleted: true; entryId: string }> {
    const entry = await this.getGradeEntryOrFail(instructorId, entryId);

    await this.gradeEntryRepository.remove(entry);

    return {
      deleted: true,
      entryId,
    };
  }

  private async getInstructorStudents(
    instructorId: string,
  ): Promise<InstructorStudentItem[]> {
    const students = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('role.name = :roleName', { roleName: RoleName.ESTUDIANTE })
      .andWhere('user.instructorId = :instructorId', { instructorId })
      .orderBy('user.firstName', 'ASC')
      .addOrderBy('user.lastName', 'ASC')
      .getMany();

    if (students.length === 0) {
      return [];
    }

    const studentIds = students.map((student) => student.id);

    const assignments = await this.studentProgramRepository
      .createQueryBuilder('studentProgram')
      .leftJoinAndSelect('studentProgram.program', 'program')
      .where('studentProgram.studentId IN (:...studentIds)', { studentIds })
      .orderBy('program.name', 'ASC')
      .getMany();

    const programsByStudent = new Map<string, ProgramSummaryResponse[]>();

    for (const assignment of assignments) {
      const currentPrograms = programsByStudent.get(assignment.studentId) ?? [];
      currentPrograms.push({
        id: assignment.program.id,
        name: assignment.program.name,
        code: assignment.program.code,
      });
      programsByStudent.set(assignment.studentId, currentPrograms);
    }

    return students.map((student) => ({
      id: student.id,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      isActive: student.isActive,
      programs: programsByStudent.get(student.id) ?? [],
    }));
  }

  private async getProgramsForStudent(studentId: string): Promise<ProgramResponse[]> {
    const assignments = await this.studentProgramRepository.find({ where: { studentId } });
    return this.programsService.getProgramsByIds(
      assignments.map((assignment) => assignment.programId),
    );
  }

  private async getProgramsForInstructor(
    instructorId: string,
  ): Promise<ProgramResponse[]> {
    const assignments = await this.instructorProgramRepository.find({
      where: { instructorId },
    });

    return this.programsService.getProgramsByIds(
      assignments.map((assignment) => assignment.programId),
    );
  }

  private async getSubjectsForStudent(studentId: string): Promise<AcademicSubjectItem[]> {
    const assignments = await this.studentProgramRepository.find({
      where: { studentId },
    });
    const programIds = [...new Set(assignments.map((assignment) => assignment.programId))];

    if (programIds.length === 0) {
      return [];
    }

    const subjects = await this.subjectRepository
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.program', 'program')
      .leftJoinAndSelect('subject.instructorSubjects', 'instructorSubject')
      .leftJoinAndSelect('instructorSubject.instructor', 'instructor')
      .leftJoinAndSelect('instructor.role', 'role')
      .where('subject.programId IN (:...programIds)', { programIds })
      .orderBy('program.name', 'ASC')
      .addOrderBy('subject.name', 'ASC')
      .getMany();

    return subjects.map((subject) =>
      this.toAcademicSubjectItem(subject, this.toInstructorSummaries(subject)),
    );
  }

  private async getSubjectsForInstructor(
    instructorId: string,
  ): Promise<AcademicSubjectItem[]> {
    const assignments = await this.instructorSubjectRepository
      .createQueryBuilder('instructorSubject')
      .leftJoinAndSelect('instructorSubject.subject', 'subject')
      .leftJoinAndSelect('subject.program', 'program')
      .where('instructorSubject.instructorId = :instructorId', { instructorId })
      .orderBy('program.name', 'ASC')
      .addOrderBy('subject.name', 'ASC')
      .getMany();

    return assignments.map((assignment) =>
      this.toAcademicSubjectItem(assignment.subject, []),
    );
  }

  private async syncInstructorSubjectsByPrograms(
    instructorId: string,
    programIds: string[],
  ): Promise<void> {
    if (programIds.length === 0) {
      await this.instructorSubjectRepository.delete({ instructorId });
      return;
    }

    const subjects = await this.subjectRepository
      .createQueryBuilder('subject')
      .where('subject.programId IN (:...programIds)', { programIds })
      .getMany();

    await this.instructorSubjectRepository.delete({ instructorId });

    if (subjects.length > 0) {
      const rows = subjects.map((subject) =>
        this.instructorSubjectRepository.create({
          instructorId,
          subjectId: subject.id,
        }),
      );
      await this.instructorSubjectRepository.save(rows);
    }
  }

  private mapProgramsByStudent(
    assignments: StudentProgramEntity[],
  ): Map<string, ProgramSummaryResponse[]> {
    const map = new Map<string, ProgramSummaryResponse[]>();

    for (const assignment of assignments) {
      if (!assignment.program) {
        continue;
      }

      const currentPrograms = map.get(assignment.studentId) ?? [];
      currentPrograms.push({
        id: assignment.program.id,
        name: assignment.program.name,
        code: assignment.program.code,
      });
      map.set(assignment.studentId, currentPrograms);
    }

    return map;
  }

  private async getProgramIdsMapByInstructor(
    instructorIds: string[],
  ): Promise<Map<string, string[]>> {
    if (instructorIds.length === 0) {
      return new Map();
    }

    const rows = await this.instructorProgramRepository
      .createQueryBuilder('instructorProgram')
      .where('instructorProgram.instructorId IN (:...instructorIds)', {
        instructorIds,
      })
      .getMany();

    return this.groupProgramIds(rows.map((row) => [row.instructorId, row.programId]));
  }

  private async getProgramIdsMapByStudent(
    studentIds: string[],
  ): Promise<Map<string, string[]>> {
    if (studentIds.length === 0) {
      return new Map();
    }

    const rows = await this.studentProgramRepository
      .createQueryBuilder('studentProgram')
      .where('studentProgram.studentId IN (:...studentIds)', {
        studentIds,
      })
      .getMany();

    return this.groupProgramIds(rows.map((row) => [row.studentId, row.programId]));
  }

  private async getInstructorSubjectsMap(
    instructorIds: string[],
  ): Promise<Map<string, InstructorSubjectsMapValue>> {
    if (instructorIds.length === 0) {
      return new Map();
    }

    const rows = await this.instructorSubjectRepository
      .createQueryBuilder('instructorSubject')
      .leftJoinAndSelect('instructorSubject.subject', 'subject')
      .leftJoinAndSelect('subject.program', 'program')
      .where('instructorSubject.instructorId IN (:...instructorIds)', {
        instructorIds,
      })
      .orderBy('program.name', 'ASC')
      .addOrderBy('subject.name', 'ASC')
      .getMany();

    const map = new Map<string, InstructorSubjectsMapValue>();

    for (const row of rows) {
      const current = map.get(row.instructorId) ?? { subjectIds: [], subjects: [] };
      current.subjectIds.push(row.subjectId);
      current.subjects.push({
        subjectId: row.subject.id,
        subjectName: row.subject.name,
        subjectCode: row.subject.code,
        isActive: row.subject.isActive,
        programId: row.subject.program.id,
        programName: row.subject.program.name,
        programCode: row.subject.program.code,
      });
      map.set(row.instructorId, current);
    }

    return map;
  }

  private groupProgramIds(rows: Array<[string, string]>): Map<string, string[]> {
    const map = new Map<string, string[]>();

    for (const [ownerId, programId] of rows) {
      const previous = map.get(ownerId) ?? [];
      previous.push(programId);
      map.set(ownerId, previous);
    }

    return map;
  }

  private toInstructorActivityPageItem(
    activity: ActivityEntity,
  ): InstructorActivityPageItem {
    return {
      id: activity.id,
      title: activity.title,
      description: activity.description ?? null,
      semester: Number(activity.semester ?? 1),
      percentage: activity.percentage === null ? null : Number(activity.percentage),
      dueDate: activity.dueDate,
      attachmentUrl: activity.attachmentUrl ?? null,
      attachmentName: activity.attachmentName ?? null,
      attachmentMimeType: activity.attachmentMimeType ?? null,
      attachmentSize:
        activity.attachmentSize === null ? null : Number(activity.attachmentSize),
      subjectId: activity.subject.id,
      subjectCode: activity.subject.code,
      subjectName: activity.subject.name,
      programId: activity.program.id,
      programCode: activity.program.code,
      programName: activity.program.name,
      createdAt: activity.createdAt,
    };
  }

  private toStudentActivityPageItem(
    activity: ActivityEntity,
    instructorName: string,
    submission: ActivitySubmissionEntity | null,
    gradeEntry: GradeEntryEntity | null,
  ): StudentActivityPageItem {
    return {
      ...this.toInstructorActivityPageItem(activity),
      instructorId: activity.instructorId,
      instructorName,
      submission: submission ? this.toActivitySubmissionItem(submission, gradeEntry) : null,
    };
  }

  private toActivitySubmissionItem(
    submission: ActivitySubmissionEntity,
    gradeEntry?: GradeEntryEntity | null,
  ): ActivitySubmissionItem {
    return {
      id: submission.id,
      status: this.toSubmissionStatus(submission.status),
      submissionText: submission.submissionText ?? null,
      attachmentUrl: submission.attachmentUrl ?? null,
      attachmentName: submission.attachmentName ?? null,
      teacherFeedback: submission.teacherFeedback ?? null,
      grade: gradeEntry ? this.toActivitySubmissionGradeItem(gradeEntry) : null,
      submittedAt: submission.submittedAt ?? null,
      reviewedAt: submission.reviewedAt ?? null,
      createdAt: submission.createdAt,
      updatedAt: submission.updatedAt,
    };
  }

  private toActivitySubmissionGradeItem(
    entry: GradeEntryEntity,
  ): ActivitySubmissionGradeItem {
    const percentage = Number(entry.percentage);
    const score = Number(entry.score);

    return {
      entryId: entry.id,
      title: entry.title,
      percentage,
      score,
      weightedScore: this.roundNumber((percentage / 100) * score),
      observations: entry.observations ?? null,
      gradedAt: entry.updatedAt,
    };
  }

  private toSubmissionStatus(
    status: ActivitySubmissionEntity['status'] | null | undefined,
  ): ActivitySubmissionStatus {
    if (status === 'reviewed') {
      return 'reviewed';
    }

    if (status === 'submitted') {
      return 'submitted';
    }

    return 'pending';
  }

  private toDateOrNull(value: Date | string | null | undefined): Date | null {
    if (!value) {
      return null;
    }

    const parsed = value instanceof Date ? value : new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  private toAcademicSubjectItem(
    subject: SubjectEntity,
    instructors: InstructorSummary[],
  ): AcademicSubjectItem {
    return {
      id: subject.id,
      name: subject.name,
      code: subject.code,
      description: subject.description,
      isActive: subject.isActive,
      program: {
        id: subject.program.id,
        name: subject.program.name,
        code: subject.program.code,
      },
      instructors,
    };
  }

  private toInstructorSummaries(subject: SubjectEntity): InstructorSummary[] {
    const map = new Map<string, InstructorSummary>();

    for (const assignment of subject.instructorSubjects ?? []) {
      const instructor = assignment.instructor;

      if (!instructor || !instructor.isActive) {
        continue;
      }

      if (instructor.role?.name !== RoleName.INSTRUCTOR) {
        continue;
      }

      if (!map.has(instructor.id)) {
        map.set(instructor.id, {
          id: instructor.id,
          firstName: instructor.firstName,
          lastName: instructor.lastName,
          email: instructor.email,
        });
      }
    }

    return [...map.values()].sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`),
    );
  }

  private async notifyStudentGradePublished(
    entry: GradeEntryEntity,
    isUpdate: boolean,
  ): Promise<void> {
    try {
      const student = await this.userRepository.findOne({
        where: { id: entry.studentId },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      });

      if (!student) {
        return;
      }

      const subject = await this.subjectRepository
        .createQueryBuilder('subject')
        .innerJoinAndSelect('subject.program', 'program')
        .where('subject.id = :subjectId', { subjectId: entry.subjectId })
        .getOne();

      if (!subject) {
        return;
      }

      const percentage = this.roundNumber(Number(entry.percentage));
      const score = this.roundNumber(Number(entry.score));
      const notificationTitle = isUpdate
        ? `Calificación actualizada: ${entry.title}`
        : `Actividad calificada: ${entry.title}`;
      const notificationMessage = `Materia ${subject.code} - ${subject.name}: ${entry.title} (${percentage}%) con nota ${score}.`;

      await this.notificationsService.createOne({
        userId: student.id,
        type: 'activity_graded',
        title: notificationTitle,
        message: notificationMessage,
        metadata: {
          gradeEntryId: entry.id,
          programId: subject.program.id,
          subjectId: subject.id,
          score,
          percentage,
        },
      });

      await this.mailService.sendActivityGradedNotificationEmail({
        email: student.email,
        firstName: student.firstName,
        activityTitle: entry.title,
        subjectCode: subject.code,
        subjectName: subject.name,
        programCode: subject.program.code,
        programName: subject.program.name,
        percentage,
        score,
        observations: entry.observations,
        isUpdated: isUpdate,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `No fue posible notificar la calificación al estudiante ${entry.studentId}: ${message}`,
      );
    }
  }

  private async assertInstructorCanManageGrade(
    instructorId: string,
    studentId: string,
    subjectId: string,
  ): Promise<{ subjectProgramId: string }> {
    await this.findUserByRoleOrFail(
      instructorId,
      RoleName.INSTRUCTOR,
      'Instructor no encontrado',
    );

    const student = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.id = :studentId', { studentId })
      .andWhere('role.name = :roleName', { roleName: RoleName.ESTUDIANTE })
      .andWhere('user.instructorId = :instructorId', { instructorId })
      .getOne();

    if (!student) {
      throw new BadRequestException(
        'Solo puedes calificar estudiantes asignados a tu cuenta',
      );
    }

    const instructorSubject = await this.instructorSubjectRepository.findOne({
      where: {
        instructorId,
        subjectId,
      },
      relations: {
        subject: true,
      },
    });

    if (!instructorSubject) {
      throw new BadRequestException(
        'No puedes calificar una materia que no tienes asignada',
      );
    }

    const studentProgram = await this.studentProgramRepository.findOne({
      where: {
        studentId,
      },
    });

    if (!studentProgram) {
      throw new BadRequestException(
        'El estudiante no tiene un programa asignado',
      );
    }

    if (studentProgram.programId !== instructorSubject.subject.programId) {
      throw new BadRequestException(
        'La materia no pertenece al programa asignado al estudiante',
      );
    }

    return {
      subjectProgramId: instructorSubject.subject.programId,
    };
  }

  private async ensurePercentageLimit(
    instructorId: string,
    studentId: string,
    subjectId: string,
    nextPercentage: number,
    excludeEntryId?: string,
  ): Promise<void> {
    const query = this.gradeEntryRepository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.percentage), 0)', 'total')
      .where('entry.instructorId = :instructorId', { instructorId })
      .andWhere('entry.studentId = :studentId', { studentId })
      .andWhere('entry.subjectId = :subjectId', { subjectId });

    if (excludeEntryId) {
      query.andWhere('entry.id != :excludeEntryId', { excludeEntryId });
    }

    const raw = await query.getRawOne<{ total: string | number | null }>();
    const currentTotal = Number(raw?.total ?? 0);
    const projectedTotal = currentTotal + nextPercentage;

    if (projectedTotal > 100.0001) {
      throw new BadRequestException(
        `La suma de porcentajes supera 100%. Actualmente llevas ${this.roundNumber(currentTotal)}%.`,
      );
    }
  }

  private toInstructorGradeEntryItem(entry: GradeEntryEntity): InstructorGradeEntryItem {
    const percentage = Number(entry.percentage);
    const score = Number(entry.score);

    return {
      id: entry.id,
      studentId: entry.studentId,
      subjectId: entry.subjectId,
      programId: entry.programId,
      title: entry.title,
      percentage,
      score,
      weightedScore: this.roundNumber((percentage / 100) * score),
      observations: entry.observations ?? null,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    };
  }

  private buildAcademicAverageSummary(parameters: {
    totalItems: number;
    gradedItems: number;
    finalScoreSum: number;
    totalPercentageSum: number;
  }): AcademicAverageSummary {
    const totalItems = Math.max(0, Math.floor(parameters.totalItems));
    const gradedItems = Math.min(
      totalItems,
      Math.max(0, Math.floor(parameters.gradedItems)),
    );
    const pendingItems = Math.max(0, totalItems - gradedItems);
    const finalScoreSum = Number.isFinite(parameters.finalScoreSum)
      ? parameters.finalScoreSum
      : 0;
    const totalPercentageSum = Number.isFinite(parameters.totalPercentageSum)
      ? parameters.totalPercentageSum
      : 0;

    return {
      totalItems,
      gradedItems,
      pendingItems,
      gradeAverage:
        gradedItems > 0 ? this.roundNumber(finalScoreSum / gradedItems) : 0,
      courseAverage: totalItems > 0 ? this.roundNumber(finalScoreSum / totalItems) : 0,
      gradeAveragePercentage:
        gradedItems > 0 ? this.roundNumber(totalPercentageSum / gradedItems) : 0,
      courseAveragePercentage:
        totalItems > 0 ? this.roundNumber(totalPercentageSum / totalItems) : 0,
    };
  }

  private computeGradeTotals(
    entries: InstructorGradeEntryItem[],
  ): InstructorGradeTotals {
    let totalPercentage = 0;
    let finalScore = 0;

    for (const entry of entries) {
      totalPercentage += entry.percentage;
      finalScore += entry.weightedScore;
    }

    return {
      totalPercentage: this.roundNumber(totalPercentage),
      finalScore: this.roundNumber(finalScore),
    };
  }

  private normalizeOptionalText(value?: string): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const normalized = value.trim();
    return normalized.length > 0 ? normalized : null;
  }

  private formatDateForText(value: Date): string {
    return value.toLocaleString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'America/Bogota',
    });
  }

  private roundNumber(value: number): number {
    return Number(value.toFixed(2));
  }

  private async getGradeEntryOrFail(
    instructorId: string,
    entryId: string,
  ): Promise<GradeEntryEntity> {
    const entry = await this.gradeEntryRepository.findOne({
      where: {
        id: entryId,
        instructorId,
      },
    });

    if (!entry) {
      throw new NotFoundException('Registro de nota no encontrado');
    }

    return entry;
  }

  private async findUserByRoleOrFail(
    userId: string,
    roleName: RoleName,
    errorMessage: string,
  ): Promise<UserEntity> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.id = :userId', { userId })
      .andWhere('role.name = :roleName', { roleName })
      .getOne();

    if (!user) {
      throw new NotFoundException(errorMessage);
    }

    return user;
  }
}

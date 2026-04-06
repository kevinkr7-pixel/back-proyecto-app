import { Repository } from 'typeorm';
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
interface ActivityAttachmentInput {
    attachmentUrl: string;
    attachmentName: string;
    attachmentMimeType: string;
    attachmentSize: number;
}
export declare class AcademicService {
    private readonly instructorProgramRepository;
    private readonly studentProgramRepository;
    private readonly instructorSubjectRepository;
    private readonly subjectRepository;
    private readonly gradeEntryRepository;
    private readonly activityRepository;
    private readonly activitySubmissionRepository;
    private readonly userRepository;
    private readonly programsService;
    private readonly notificationsService;
    private readonly mailService;
    private readonly logger;
    constructor(instructorProgramRepository: Repository<InstructorProgramEntity>, studentProgramRepository: Repository<StudentProgramEntity>, instructorSubjectRepository: Repository<InstructorSubjectEntity>, subjectRepository: Repository<SubjectEntity>, gradeEntryRepository: Repository<GradeEntryEntity>, activityRepository: Repository<ActivityEntity>, activitySubmissionRepository: Repository<ActivitySubmissionEntity>, userRepository: Repository<UserEntity>, programsService: ProgramsService, notificationsService: NotificationsService, mailService: MailService);
    setInstructorPrograms(instructorId: string, setProgramAssignmentsDto: SetProgramAssignmentsDto): Promise<{
        instructorId: string;
        programIds: string[];
    }>;
    setStudentPrograms(studentId: string, setProgramAssignmentsDto: SetProgramAssignmentsDto): Promise<{
        studentId: string;
        programIds: string[];
    }>;
    setInstructorSubjects(instructorId: string, setSubjectAssignmentsDto: SetSubjectAssignmentsDto): Promise<{
        instructorId: string;
        subjectIds: string[];
    }>;
    getAdminOverview(): Promise<AdminOverviewResponse>;
    getMyAcademicContext(userId: string, roleName: RoleName): Promise<MyAcademicContext>;
    getInstructorGradeEntries(instructorId: string, queryDto: InstructorGradeEntriesQueryDto): Promise<InstructorGradeEntriesResponse>;
    getInstructorGradebook(instructorId: string, queryDto: InstructorGradebookQueryDto): Promise<InstructorGradebookResponse>;
    getInstructorStudentsPage(instructorId: string, queryDto: InstructorStudentsQueryDto): Promise<PageDto<InstructorStudentPageItem>>;
    getInstructorActivitiesPage(instructorId: string, queryDto: InstructorActivitiesQueryDto): Promise<PageDto<InstructorActivityPageItem>>;
    getStudentActivitiesPage(studentId: string, queryDto: StudentActivitiesQueryDto): Promise<PageDto<StudentActivityPageItem>>;
    getInstructorActivitySubmissionsPage(instructorId: string, activityId: string, queryDto: InstructorActivitySubmissionsQueryDto): Promise<PageDto<InstructorActivitySubmissionPageItem>>;
    reviewInstructorActivitySubmission(instructorId: string, activityId: string, studentId: string, reviewInstructorActivitySubmissionDto: ReviewInstructorActivitySubmissionDto): Promise<ActivitySubmissionItem>;
    getStudentProgramsPage(studentId: string, queryDto: StudentProgramsQueryDto): Promise<PageDto<StudentProgramPageItem>>;
    getStudentSubjectsPage(studentId: string, queryDto: StudentSubjectsQueryDto): Promise<PageDto<StudentSubjectPageItem>>;
    getStudentSubjectActivitiesPage(studentId: string, queryDto: StudentSubjectActivitiesQueryDto): Promise<StudentSubjectActivitiesResponse>;
    getStudentGradebook(studentId: string, queryDto: StudentGradebookQueryDto): Promise<StudentGradebookResponse>;
    createInstructorActivity(instructorId: string, createInstructorActivityDto: CreateInstructorActivityDto, attachment?: ActivityAttachmentInput): Promise<InstructorActivityPageItem>;
    submitStudentActivity(studentId: string, activityId: string, submitStudentActivityDto: SubmitStudentActivityDto, uploadedAttachment?: {
        attachmentUrl: string;
        attachmentName: string;
    }): Promise<ActivitySubmissionItem>;
    createInstructorGradeEntry(instructorId: string, createInstructorGradeEntryDto: CreateInstructorGradeEntryDto): Promise<InstructorGradeEntryItem>;
    updateInstructorGradeEntry(instructorId: string, entryId: string, updateInstructorGradeEntryDto: UpdateInstructorGradeEntryDto): Promise<InstructorGradeEntryItem>;
    deleteInstructorGradeEntry(instructorId: string, entryId: string): Promise<{
        deleted: true;
        entryId: string;
    }>;
    private getInstructorStudents;
    private getProgramsForStudent;
    private getProgramsForInstructor;
    private getSubjectsForStudent;
    private getSubjectsForInstructor;
    private syncInstructorSubjectsByPrograms;
    private mapProgramsByStudent;
    private getProgramIdsMapByInstructor;
    private getProgramIdsMapByStudent;
    private getInstructorSubjectsMap;
    private groupProgramIds;
    private toInstructorActivityPageItem;
    private toStudentActivityPageItem;
    private toActivitySubmissionItem;
    private toActivitySubmissionGradeItem;
    private toSubmissionStatus;
    private toDateOrNull;
    private toAcademicSubjectItem;
    private toInstructorSummaries;
    private notifyStudentGradePublished;
    private assertInstructorCanManageGrade;
    private ensurePercentageLimit;
    private toInstructorGradeEntryItem;
    private buildAcademicAverageSummary;
    private computeGradeTotals;
    private normalizeOptionalText;
    private formatDateForText;
    private roundNumber;
    private getGradeEntryOrFail;
    private findUserByRoleOrFail;
}
export {};

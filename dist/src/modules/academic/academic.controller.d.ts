import type { Request } from 'express';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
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
interface UploadedAttachmentFile {
    filename: string;
    originalname: string;
    mimetype: string;
    size: number;
}
export declare class AcademicController {
    private readonly academicService;
    constructor(academicService: AcademicService);
    assignProgramsToInstructor(instructorId: string, setProgramAssignmentsDto: SetProgramAssignmentsDto): Promise<{
        instructorId: string;
        programIds: string[];
    }>;
    assignProgramsToStudent(studentId: string, setProgramAssignmentsDto: SetProgramAssignmentsDto): Promise<{
        studentId: string;
        programIds: string[];
    }>;
    assignSubjectsToInstructor(instructorId: string, setSubjectAssignmentsDto: SetSubjectAssignmentsDto): Promise<{
        instructorId: string;
        subjectIds: string[];
    }>;
    adminOverview(): Promise<import("./academic.service").AdminOverviewResponse>;
    me(user: AuthenticatedUser): Promise<import("./academic.service").MyAcademicContext>;
    listInstructorGradeEntries(user: AuthenticatedUser, queryDto: InstructorGradeEntriesQueryDto): Promise<import("./academic.service").InstructorGradeEntriesResponse>;
    listInstructorGradebook(user: AuthenticatedUser, queryDto: InstructorGradebookQueryDto): Promise<import("./academic.service").InstructorGradebookResponse>;
    listInstructorActivities(user: AuthenticatedUser, queryDto: InstructorActivitiesQueryDto): Promise<import("../../common/dto/page.dto").PageDto<import("./academic.service").InstructorActivityPageItem>>;
    listInstructorActivitySubmissions(user: AuthenticatedUser, activityId: string, queryDto: InstructorActivitySubmissionsQueryDto): Promise<import("../../common/dto/page.dto").PageDto<import("./academic.service").InstructorActivitySubmissionPageItem>>;
    reviewInstructorActivitySubmission(user: AuthenticatedUser, activityId: string, studentId: string, reviewInstructorActivitySubmissionDto: ReviewInstructorActivitySubmissionDto): Promise<import("./academic.service").ActivitySubmissionItem>;
    listInstructorStudents(user: AuthenticatedUser, queryDto: InstructorStudentsQueryDto): Promise<import("../../common/dto/page.dto").PageDto<import("./academic.service").InstructorStudentPageItem>>;
    listStudentGradebook(user: AuthenticatedUser, queryDto: StudentGradebookQueryDto): Promise<import("./academic.service").StudentGradebookResponse>;
    listStudentActivities(user: AuthenticatedUser, queryDto: StudentActivitiesQueryDto): Promise<import("../../common/dto/page.dto").PageDto<import("./academic.service").StudentActivityPageItem>>;
    submitStudentActivity(user: AuthenticatedUser, activityId: string, request: Request, submitStudentActivityDto: SubmitStudentActivityDto, attachmentFile?: UploadedAttachmentFile): Promise<import("./academic.service").ActivitySubmissionItem>;
    listStudentPrograms(user: AuthenticatedUser, queryDto: StudentProgramsQueryDto): Promise<import("../../common/dto/page.dto").PageDto<import("./academic.service").StudentProgramPageItem>>;
    listStudentSubjects(user: AuthenticatedUser, queryDto: StudentSubjectsQueryDto): Promise<import("../../common/dto/page.dto").PageDto<import("./academic.service").StudentSubjectPageItem>>;
    listStudentSubjectActivities(user: AuthenticatedUser, queryDto: StudentSubjectActivitiesQueryDto): Promise<import("./academic.service").StudentSubjectActivitiesResponse>;
    createInstructorGradeEntry(user: AuthenticatedUser, createInstructorGradeEntryDto: CreateInstructorGradeEntryDto): Promise<import("./academic.service").InstructorGradeEntryItem>;
    createInstructorActivity(user: AuthenticatedUser, request: Request, createInstructorActivityDto: CreateInstructorActivityDto, attachmentFile?: UploadedAttachmentFile): Promise<import("./academic.service").InstructorActivityPageItem>;
    updateInstructorGradeEntry(user: AuthenticatedUser, entryId: string, updateInstructorGradeEntryDto: UpdateInstructorGradeEntryDto): Promise<import("./academic.service").InstructorGradeEntryItem>;
    deleteInstructorGradeEntry(user: AuthenticatedUser, entryId: string): Promise<{
        deleted: true;
        entryId: string;
    }>;
}
export {};

"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AcademicController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const path_1 = require("path");
const fs_1 = require("fs");
const crypto_1 = require("crypto");
const multer_1 = require("multer");
const auth_user_decorator_1 = require("../../common/decorators/auth-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const role_enum_1 = require("../role/role.enum");
const create_instructor_activity_dto_1 = require("./dto/create-instructor-activity.dto");
const create_instructor_grade_entry_dto_1 = require("./dto/create-instructor-grade-entry.dto");
const instructor_activity_submissions_query_dto_1 = require("./dto/instructor-activity-submissions-query.dto");
const instructor_activities_query_dto_1 = require("./dto/instructor-activities-query.dto");
const instructor_grade_entries_query_dto_1 = require("./dto/instructor-grade-entries-query.dto");
const instructor_gradebook_query_dto_1 = require("./dto/instructor-gradebook-query.dto");
const instructor_students_query_dto_1 = require("./dto/instructor-students-query.dto");
const set_program_assignments_dto_1 = require("./dto/set-program-assignments.dto");
const set_subject_assignments_dto_1 = require("./dto/set-subject-assignments.dto");
const submit_student_activity_dto_1 = require("./dto/submit-student-activity.dto");
const review_instructor_activity_submission_dto_1 = require("./dto/review-instructor-activity-submission.dto");
const student_activities_query_dto_1 = require("./dto/student-activities-query.dto");
const student_gradebook_query_dto_1 = require("./dto/student-gradebook-query.dto");
const student_programs_query_dto_1 = require("./dto/student-programs-query.dto");
const student_subject_activities_query_dto_1 = require("./dto/student-subject-activities-query.dto");
const student_subjects_query_dto_1 = require("./dto/student-subjects-query.dto");
const update_instructor_grade_entry_dto_1 = require("./dto/update-instructor-grade-entry.dto");
const academic_service_1 = require("./academic.service");
const INSTRUCTOR_ACTIVITY_UPLOAD_DIR = (0, path_1.join)(process.cwd(), 'uploads', 'academic-activities');
const STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR = (0, path_1.join)(process.cwd(), 'uploads', 'academic-submissions');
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
function ensureInstructorActivityUploadDirectory() {
    if ((0, fs_1.existsSync)(INSTRUCTOR_ACTIVITY_UPLOAD_DIR)) {
        return;
    }
    (0, fs_1.mkdirSync)(INSTRUCTOR_ACTIVITY_UPLOAD_DIR, { recursive: true });
}
function ensureStudentActivitySubmissionUploadDirectory() {
    if ((0, fs_1.existsSync)(STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR)) {
        return;
    }
    (0, fs_1.mkdirSync)(STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR, { recursive: true });
}
function normalizeAttachmentName(originalName) {
    const trimmed = originalName.trim();
    if (!trimmed) {
        return 'adjunto';
    }
    return trimmed.length > 255 ? trimmed.slice(0, 255) : trimmed;
}
function buildAttachmentPublicUrl(request, directorySegment, filename) {
    return `${request.protocol}://${request.get('host')}/uploads/${directorySegment}/${filename}`;
}
let AcademicController = class AcademicController {
    academicService;
    constructor(academicService) {
        this.academicService = academicService;
    }
    assignProgramsToInstructor(instructorId, setProgramAssignmentsDto) {
        return this.academicService.setInstructorPrograms(instructorId, setProgramAssignmentsDto);
    }
    assignProgramsToStudent(studentId, setProgramAssignmentsDto) {
        return this.academicService.setStudentPrograms(studentId, setProgramAssignmentsDto);
    }
    assignSubjectsToInstructor(instructorId, setSubjectAssignmentsDto) {
        return this.academicService.setInstructorSubjects(instructorId, setSubjectAssignmentsDto);
    }
    adminOverview() {
        return this.academicService.getAdminOverview();
    }
    me(user) {
        return this.academicService.getMyAcademicContext(user.id, user.role.name);
    }
    listInstructorGradeEntries(user, queryDto) {
        return this.academicService.getInstructorGradeEntries(user.id, queryDto);
    }
    listInstructorGradebook(user, queryDto) {
        return this.academicService.getInstructorGradebook(user.id, queryDto);
    }
    listInstructorActivities(user, queryDto) {
        return this.academicService.getInstructorActivitiesPage(user.id, queryDto);
    }
    listInstructorActivitySubmissions(user, activityId, queryDto) {
        return this.academicService.getInstructorActivitySubmissionsPage(user.id, activityId, queryDto);
    }
    reviewInstructorActivitySubmission(user, activityId, studentId, reviewInstructorActivitySubmissionDto) {
        return this.academicService.reviewInstructorActivitySubmission(user.id, activityId, studentId, reviewInstructorActivitySubmissionDto);
    }
    listInstructorStudents(user, queryDto) {
        return this.academicService.getInstructorStudentsPage(user.id, queryDto);
    }
    listStudentGradebook(user, queryDto) {
        return this.academicService.getStudentGradebook(user.id, queryDto);
    }
    listStudentActivities(user, queryDto) {
        return this.academicService.getStudentActivitiesPage(user.id, queryDto);
    }
    async submitStudentActivity(user, activityId, request, submitStudentActivityDto, attachmentFile) {
        const uploadedFilePath = attachmentFile && attachmentFile.filename
            ? (0, path_1.join)(STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR, attachmentFile.filename)
            : null;
        const attachment = attachmentFile && attachmentFile.filename
            ? {
                attachmentUrl: buildAttachmentPublicUrl(request, STUDENT_ACTIVITY_SUBMISSION_UPLOAD_SEGMENT, attachmentFile.filename),
                attachmentName: normalizeAttachmentName(attachmentFile.originalname),
            }
            : undefined;
        try {
            return await this.academicService.submitStudentActivity(user.id, activityId, submitStudentActivityDto, attachment);
        }
        catch (error) {
            if (uploadedFilePath && (0, fs_1.existsSync)(uploadedFilePath)) {
                (0, fs_1.unlinkSync)(uploadedFilePath);
            }
            throw error;
        }
    }
    listStudentPrograms(user, queryDto) {
        return this.academicService.getStudentProgramsPage(user.id, queryDto);
    }
    listStudentSubjects(user, queryDto) {
        return this.academicService.getStudentSubjectsPage(user.id, queryDto);
    }
    listStudentSubjectActivities(user, queryDto) {
        return this.academicService.getStudentSubjectActivitiesPage(user.id, queryDto);
    }
    createInstructorGradeEntry(user, createInstructorGradeEntryDto) {
        return this.academicService.createInstructorGradeEntry(user.id, createInstructorGradeEntryDto);
    }
    async createInstructorActivity(user, request, createInstructorActivityDto, attachmentFile) {
        const uploadedFilePath = attachmentFile && attachmentFile.filename
            ? (0, path_1.join)(INSTRUCTOR_ACTIVITY_UPLOAD_DIR, attachmentFile.filename)
            : null;
        const attachment = attachmentFile && attachmentFile.filename
            ? {
                attachmentUrl: buildAttachmentPublicUrl(request, INSTRUCTOR_ACTIVITY_UPLOAD_SEGMENT, attachmentFile.filename),
                attachmentName: normalizeAttachmentName(attachmentFile.originalname),
                attachmentMimeType: attachmentFile.mimetype ?? '',
                attachmentSize: attachmentFile.size ?? 0,
            }
            : undefined;
        try {
            return await this.academicService.createInstructorActivity(user.id, createInstructorActivityDto, attachment);
        }
        catch (error) {
            if (uploadedFilePath && (0, fs_1.existsSync)(uploadedFilePath)) {
                (0, fs_1.unlinkSync)(uploadedFilePath);
            }
            throw error;
        }
    }
    updateInstructorGradeEntry(user, entryId, updateInstructorGradeEntryDto) {
        return this.academicService.updateInstructorGradeEntry(user.id, entryId, updateInstructorGradeEntryDto);
    }
    deleteInstructorGradeEntry(user, entryId) {
        return this.academicService.deleteInstructorGradeEntry(user.id, entryId);
    }
};
exports.AcademicController = AcademicController;
__decorate([
    (0, common_1.Put)('instructors/:instructorId/programs'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('instructorId', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, set_program_assignments_dto_1.SetProgramAssignmentsDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "assignProgramsToInstructor", null);
__decorate([
    (0, common_1.Put)('students/:studentId/programs'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('studentId', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, set_program_assignments_dto_1.SetProgramAssignmentsDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "assignProgramsToStudent", null);
__decorate([
    (0, common_1.Put)('instructors/:instructorId/subjects'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('instructorId', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, set_subject_assignments_dto_1.SetSubjectAssignmentsDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "assignSubjectsToInstructor", null);
__decorate([
    (0, common_1.Get)('admin-overview'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "adminOverview", null);
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "me", null);
__decorate([
    (0, common_1.Get)('instructor/grades'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, instructor_grade_entries_query_dto_1.InstructorGradeEntriesQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listInstructorGradeEntries", null);
__decorate([
    (0, common_1.Get)('instructor/gradebook'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, instructor_gradebook_query_dto_1.InstructorGradebookQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listInstructorGradebook", null);
__decorate([
    (0, common_1.Get)('instructor/activities'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, instructor_activities_query_dto_1.InstructorActivitiesQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listInstructorActivities", null);
__decorate([
    (0, common_1.Get)('instructor/activities/:activityId/submissions'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Param)('activityId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, instructor_activity_submissions_query_dto_1.InstructorActivitySubmissionsQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listInstructorActivitySubmissions", null);
__decorate([
    (0, common_1.Patch)('instructor/activities/:activityId/submissions/:studentId'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Param)('activityId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Param)('studentId', new common_1.ParseUUIDPipe())),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, review_instructor_activity_submission_dto_1.ReviewInstructorActivitySubmissionDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "reviewInstructorActivitySubmission", null);
__decorate([
    (0, common_1.Get)('instructor/students'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, instructor_students_query_dto_1.InstructorStudentsQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listInstructorStudents", null);
__decorate([
    (0, common_1.Get)('student/gradebook'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, student_gradebook_query_dto_1.StudentGradebookQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listStudentGradebook", null);
__decorate([
    (0, common_1.Get)('student/activities'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, student_activities_query_dto_1.StudentActivitiesQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listStudentActivities", null);
__decorate([
    (0, common_1.Post)('student/activities/:activityId/submission'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ESTUDIANTE),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('attachment', {
        storage: (0, multer_1.diskStorage)({
            destination: (_request, _file, callback) => {
                ensureStudentActivitySubmissionUploadDirectory();
                callback(null, STUDENT_ACTIVITY_SUBMISSION_UPLOAD_DIR);
            },
            filename: (_request, file, callback) => {
                const extension = (0, path_1.extname)(file.originalname).toLowerCase();
                callback(null, `${Date.now()}-${(0, crypto_1.randomUUID)()}${extension}`);
            },
        }),
        limits: {
            fileSize: MAX_ACTIVITY_ATTACHMENT_SIZE_BYTES,
        },
        fileFilter: (_request, file, callback) => {
            const extension = (0, path_1.extname)(file.originalname).toLowerCase();
            const mimeType = file.mimetype.toLowerCase();
            if (!ALLOWED_ACTIVITY_ATTACHMENT_EXTENSIONS.has(extension) ||
                !ALLOWED_ACTIVITY_ATTACHMENT_MIME_TYPES.has(mimeType)) {
                callback(new common_1.BadRequestException('Formato de archivo no permitido para la entrega'), false);
                return;
            }
            callback(null, true);
        },
    })),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Param)('activityId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Body)()),
    __param(4, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object, submit_student_activity_dto_1.SubmitStudentActivityDto, Object]),
    __metadata("design:returntype", Promise)
], AcademicController.prototype, "submitStudentActivity", null);
__decorate([
    (0, common_1.Get)('student/programs'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, student_programs_query_dto_1.StudentProgramsQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listStudentPrograms", null);
__decorate([
    (0, common_1.Get)('student/subjects'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, student_subjects_query_dto_1.StudentSubjectsQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listStudentSubjects", null);
__decorate([
    (0, common_1.Get)('student/subject-activities'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, student_subject_activities_query_dto_1.StudentSubjectActivitiesQueryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "listStudentSubjectActivities", null);
__decorate([
    (0, common_1.Post)('instructor/grades'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_instructor_grade_entry_dto_1.CreateInstructorGradeEntryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "createInstructorGradeEntry", null);
__decorate([
    (0, common_1.Post)('instructor/activities'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('attachment', {
        storage: (0, multer_1.diskStorage)({
            destination: (_request, _file, callback) => {
                ensureInstructorActivityUploadDirectory();
                callback(null, INSTRUCTOR_ACTIVITY_UPLOAD_DIR);
            },
            filename: (_request, file, callback) => {
                const extension = (0, path_1.extname)(file.originalname).toLowerCase();
                callback(null, `${Date.now()}-${(0, crypto_1.randomUUID)()}${extension}`);
            },
        }),
        limits: {
            fileSize: MAX_ACTIVITY_ATTACHMENT_SIZE_BYTES,
        },
        fileFilter: (_request, file, callback) => {
            const extension = (0, path_1.extname)(file.originalname).toLowerCase();
            const mimeType = file.mimetype.toLowerCase();
            if (!ALLOWED_ACTIVITY_ATTACHMENT_EXTENSIONS.has(extension) ||
                !ALLOWED_ACTIVITY_ATTACHMENT_MIME_TYPES.has(mimeType)) {
                callback(new common_1.BadRequestException('Formato de archivo no permitido para la actividad'), false);
                return;
            }
            callback(null, true);
        },
    })),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, create_instructor_activity_dto_1.CreateInstructorActivityDto, Object]),
    __metadata("design:returntype", Promise)
], AcademicController.prototype, "createInstructorActivity", null);
__decorate([
    (0, common_1.Patch)('instructor/grades/:entryId'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Param)('entryId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_instructor_grade_entry_dto_1.UpdateInstructorGradeEntryDto]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "updateInstructorGradeEntry", null);
__decorate([
    (0, common_1.Delete)('instructor/grades/:entryId'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Param)('entryId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AcademicController.prototype, "deleteInstructorGradeEntry", null);
exports.AcademicController = AcademicController = __decorate([
    (0, common_1.Controller)('academic'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [academic_service_1.AcademicService])
], AcademicController);
//# sourceMappingURL=academic.controller.js.map
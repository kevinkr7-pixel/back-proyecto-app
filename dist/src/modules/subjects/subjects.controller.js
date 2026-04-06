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
exports.SubjectsController = void 0;
const common_1 = require("@nestjs/common");
const auth_user_decorator_1 = require("../../common/decorators/auth-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const role_enum_1 = require("../role/role.enum");
const create_subject_dto_1 = require("./dto/create-subject.dto");
const subject_page_options_dto_1 = require("./dto/subject-page-options.dto");
const update_subject_dto_1 = require("./dto/update-subject.dto");
const subjects_service_1 = require("./subjects.service");
let SubjectsController = class SubjectsController {
    subjectsService;
    constructor(subjectsService) {
        this.subjectsService = subjectsService;
    }
    listSubjects(pageOptionsDto) {
        return this.subjectsService.listSubjects(pageOptionsDto);
    }
    getSubject(subjectId) {
        return this.subjectsService.getSubject(subjectId);
    }
    createSubject(programId, user, createSubjectDto) {
        return this.subjectsService.createSubject(programId, createSubjectDto, user.id);
    }
    updateSubject(subjectId, updateSubjectDto) {
        return this.subjectsService.updateSubject(subjectId, updateSubjectDto);
    }
    deleteSubject(subjectId) {
        return this.subjectsService.deleteSubject(subjectId);
    }
};
exports.SubjectsController = SubjectsController;
__decorate([
    (0, common_1.Get)('subjects'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR, role_enum_1.RoleName.INSTRUCTOR, role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [subject_page_options_dto_1.SubjectPageOptionsDto]),
    __metadata("design:returntype", Promise)
], SubjectsController.prototype, "listSubjects", null);
__decorate([
    (0, common_1.Get)('subjects/:subjectId'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR, role_enum_1.RoleName.INSTRUCTOR, role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, common_1.Param)('subjectId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubjectsController.prototype, "getSubject", null);
__decorate([
    (0, common_1.Post)('programs/:programId/subjects'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('programId', new common_1.ParseUUIDPipe())),
    __param(1, (0, auth_user_decorator_1.AuthUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_subject_dto_1.CreateSubjectDto]),
    __metadata("design:returntype", void 0)
], SubjectsController.prototype, "createSubject", null);
__decorate([
    (0, common_1.Patch)('subjects/:subjectId'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('subjectId', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_subject_dto_1.UpdateSubjectDto]),
    __metadata("design:returntype", void 0)
], SubjectsController.prototype, "updateSubject", null);
__decorate([
    (0, common_1.Delete)('subjects/:subjectId'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('subjectId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SubjectsController.prototype, "deleteSubject", null);
exports.SubjectsController = SubjectsController = __decorate([
    (0, common_1.Controller)('academic'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [subjects_service_1.SubjectsService])
], SubjectsController);
//# sourceMappingURL=subjects.controller.js.map
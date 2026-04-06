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
exports.UserController = void 0;
const common_1 = require("@nestjs/common");
const auth_user_decorator_1 = require("../../common/decorators/auth-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const role_enum_1 = require("../role/role.enum");
const assign_instructor_dto_1 = require("./dto/assign-instructor.dto");
const create_user_dto_1 = require("./dto/create-user.dto");
const update_profile_dto_1 = require("./dto/update-profile.dto");
const update_user_dto_1 = require("./dto/update-user.dto");
const user_page_options_dto_1 = require("./dto/user-page-options.dto");
const user_service_1 = require("./user.service");
let UserController = class UserController {
    userService;
    constructor(userService) {
        this.userService = userService;
    }
    me(user) {
        return this.userService.findPublicById(user.id);
    }
    findAll(pageOptionsDto) {
        return this.userService.findAll(pageOptionsDto);
    }
    findInstructors(pageOptionsDto) {
        return this.userService.findInstructors(pageOptionsDto);
    }
    findStudents(pageOptionsDto) {
        return this.userService.findStudents(pageOptionsDto);
    }
    getStats() {
        return this.userService.getUserStats();
    }
    findMyStudents(user, pageOptionsDto) {
        return this.userService.findStudentsByInstructor(user.id, pageOptionsDto);
    }
    findById(id) {
        return this.userService.findPublicById(id);
    }
    updateMyProfile(user, updateProfileDto) {
        return this.userService.updateMyProfile(user.id, updateProfileDto);
    }
    create(createUserDto) {
        return this.userService.create(createUserDto);
    }
    assignInstructor(id, assignInstructorDto) {
        return this.userService.assignInstructorToStudent(id, assignInstructorDto);
    }
    update(id, updateUserDto) {
        return this.userService.updateByAdmin(id, updateUserDto);
    }
    remove(id) {
        return this.userService.deleteByAdmin(id);
    }
};
exports.UserController = UserController;
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "me", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_page_options_dto_1.UserPageOptionsDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('instructors'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_page_options_dto_1.UserPageOptionsDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findInstructors", null);
__decorate([
    (0, common_1.Get)('students'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_page_options_dto_1.UserPageOptionsDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findStudents", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UserController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('my-students'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.INSTRUCTOR),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_page_options_dto_1.UserPageOptionsDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findMyStudents", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findById", null);
__decorate([
    (0, common_1.Patch)('me'),
    __param(0, (0, auth_user_decorator_1.AuthUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_profile_dto_1.UpdateProfileDto]),
    __metadata("design:returntype", void 0)
], UserController.prototype, "updateMyProfile", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_user_dto_1.CreateUserDto]),
    __metadata("design:returntype", void 0)
], UserController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id/instructor'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, assign_instructor_dto_1.AssignInstructorDto]),
    __metadata("design:returntype", void 0)
], UserController.prototype, "assignInstructor", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", void 0)
], UserController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UserController.prototype, "remove", null);
exports.UserController = UserController = __decorate([
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [user_service_1.UserService])
], UserController);
//# sourceMappingURL=user.controller.js.map
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEntity = void 0;
const bcrypt = __importStar(require("bcryptjs"));
const typeorm_1 = require("typeorm");
const app_base_entity_1 = require("../../common/entities/app-base.entity");
const instructor_subject_entity_1 = require("../academic/entities/instructor-subject.entity");
const city_entity_1 = require("../locations/entities/city.entity");
const department_entity_1 = require("../locations/entities/department.entity");
const role_entity_1 = require("../role/role.entity");
let UserEntity = class UserEntity extends app_base_entity_1.AppBaseEntity {
    email;
    password;
    previousPassword;
    loadPreviousPassword() {
        this.previousPassword = this.password;
    }
    async hashPassword() {
        if (!this.password) {
            return;
        }
        if (this.previousPassword === this.password) {
            return;
        }
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
    firstName;
    lastName;
    documentType;
    documentNumber;
    birthDate;
    gender;
    nationality;
    maritalStatus;
    residenceAddress;
    country;
    phoneNumber;
    occupation;
    bloodType;
    departmentId;
    department;
    cityId;
    city;
    isActive;
    emailVerified;
    emailConfirmationToken;
    emailConfirmationSentAt;
    role;
    instructorId;
    instructor;
    students;
    instructorSubjects;
};
exports.UserEntity = UserEntity;
__decorate([
    (0, typeorm_1.Column)({ unique: true }),
    __metadata("design:type", String)
], UserEntity.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ select: false }),
    __metadata("design:type", String)
], UserEntity.prototype, "password", void 0);
__decorate([
    (0, typeorm_1.AfterLoad)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UserEntity.prototype, "loadPreviousPassword", null);
__decorate([
    (0, typeorm_1.BeforeInsert)(),
    (0, typeorm_1.BeforeUpdate)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UserEntity.prototype, "hashPassword", null);
__decorate([
    (0, typeorm_1.Column)({ name: 'first_name' }),
    __metadata("design:type", String)
], UserEntity.prototype, "firstName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_name' }),
    __metadata("design:type", String)
], UserEntity.prototype, "lastName", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'document_type',
        type: 'varchar',
        length: 30,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "documentType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'document_number',
        type: 'varchar',
        length: 40,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "documentNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'birth_date',
        type: 'date',
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "birthDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'gender',
        type: 'varchar',
        length: 30,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "gender", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'nationality',
        type: 'varchar',
        length: 80,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "nationality", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'marital_status',
        type: 'varchar',
        length: 30,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "maritalStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'residence_address',
        type: 'varchar',
        length: 255,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "residenceAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'country',
        type: 'varchar',
        length: 80,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "country", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'phone_number',
        type: 'varchar',
        length: 30,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "phoneNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'occupation',
        type: 'varchar',
        length: 120,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "occupation", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'blood_type',
        type: 'varchar',
        length: 10,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "bloodType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'departmentId', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", Object)
], UserEntity.prototype, "departmentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => department_entity_1.DepartmentEntity, {
        nullable: true,
        onDelete: 'SET NULL',
        eager: false,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'departmentId' }),
    __metadata("design:type", Object)
], UserEntity.prototype, "department", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cityId', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", Object)
], UserEntity.prototype, "cityId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => city_entity_1.CityEntity, {
        nullable: true,
        onDelete: 'SET NULL',
        eager: false,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'cityId' }),
    __metadata("design:type", Object)
], UserEntity.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], UserEntity.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email_verified', default: false }),
    __metadata("design:type", Boolean)
], UserEntity.prototype, "emailVerified", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'email_confirmation_token',
        type: 'varchar',
        length: 128,
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "emailConfirmationToken", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'email_confirmation_sent_at',
        type: 'datetime',
        nullable: true,
    }),
    __metadata("design:type", Object)
], UserEntity.prototype, "emailConfirmationSentAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => role_entity_1.RoleEntity, (role) => role.users, {
        eager: true,
        nullable: false,
    }),
    __metadata("design:type", role_entity_1.RoleEntity)
], UserEntity.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'instructorId', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", Object)
], UserEntity.prototype, "instructorId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => UserEntity, (user) => user.students, {
        nullable: true,
        onDelete: 'SET NULL',
        eager: false,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'instructorId' }),
    __metadata("design:type", Object)
], UserEntity.prototype, "instructor", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => UserEntity, (user) => user.instructor),
    __metadata("design:type", Array)
], UserEntity.prototype, "students", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => instructor_subject_entity_1.InstructorSubjectEntity, (instructorSubject) => instructorSubject.instructor),
    __metadata("design:type", Array)
], UserEntity.prototype, "instructorSubjects", void 0);
exports.UserEntity = UserEntity = __decorate([
    (0, typeorm_1.Entity)({ name: 'users' })
], UserEntity);
//# sourceMappingURL=user.entity.js.map
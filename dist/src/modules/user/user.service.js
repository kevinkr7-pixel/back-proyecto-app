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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const page_dto_1 = require("../../common/dto/page.dto");
const page_meta_dto_1 = require("../../common/dto/page-meta.dto");
const identification_type_entity_1 = require("../identification-types/entities/identification-type.entity");
const city_entity_1 = require("../locations/entities/city.entity");
const department_entity_1 = require("../locations/entities/department.entity");
const role_enum_1 = require("../role/role.enum");
const role_service_1 = require("../role/role.service");
const user_entity_1 = require("./user.entity");
let UserService = class UserService {
    userRepository;
    departmentRepository;
    cityRepository;
    identificationTypeRepository;
    roleService;
    constructor(userRepository, departmentRepository, cityRepository, identificationTypeRepository, roleService) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.cityRepository = cityRepository;
        this.identificationTypeRepository = identificationTypeRepository;
        this.roleService = roleService;
    }
    async findAll(pageOptionsDto) {
        return this.findUsersByOptions(pageOptionsDto);
    }
    async findInstructors(pageOptionsDto) {
        return this.findUsersByOptions(pageOptionsDto, {
            roleName: role_enum_1.RoleName.INSTRUCTOR,
            sortByName: true,
        });
    }
    async findStudents(pageOptionsDto) {
        return this.findUsersByOptions(pageOptionsDto, {
            roleName: role_enum_1.RoleName.ESTUDIANTE,
            sortByName: true,
        });
    }
    async findStudentsByInstructor(instructorId, pageOptionsDto) {
        return this.findUsersByOptions(pageOptionsDto, {
            roleName: role_enum_1.RoleName.ESTUDIANTE,
            instructorId,
            sortByName: true,
        });
    }
    async findPublicById(id) {
        const user = await this.findByIdOrFail(id);
        return this.toPublicUser(user);
    }
    async getUserStats() {
        const rows = await this.userRepository
            .createQueryBuilder('user')
            .leftJoin('user.role', 'role')
            .select('role.name', 'roleName')
            .addSelect('COUNT(user.id)', 'count')
            .groupBy('role.name')
            .getRawMany();
        const stats = {
            total: 0,
            administrators: 0,
            instructors: 0,
            students: 0,
        };
        for (const row of rows) {
            const count = Number(row.count) || 0;
            stats.total += count;
            if (row.roleName === role_enum_1.RoleName.ADMINISTRADOR) {
                stats.administrators = count;
            }
            else if (row.roleName === role_enum_1.RoleName.INSTRUCTOR) {
                stats.instructors = count;
            }
            else if (row.roleName === role_enum_1.RoleName.ESTUDIANTE) {
                stats.students = count;
            }
        }
        return stats;
    }
    async findById(id) {
        return this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.role', 'role')
            .leftJoinAndSelect('user.instructor', 'instructor')
            .leftJoinAndSelect('user.department', 'department')
            .leftJoinAndSelect('user.city', 'city')
            .where('user.id = :id', { id })
            .getOne();
    }
    async findByIdOrFail(id) {
        const user = await this.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        return user;
    }
    async findByEmail(email) {
        return this.userRepository.findOne({ where: { email } });
    }
    async findByEmailConfirmationToken(token) {
        return this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.role', 'role')
            .leftJoinAndSelect('user.instructor', 'instructor')
            .leftJoinAndSelect('user.department', 'department')
            .leftJoinAndSelect('user.city', 'city')
            .where('user.emailConfirmationToken = :token', { token })
            .getOne();
    }
    async findByEmailWithPassword(email) {
        const userWithPassword = await this.userRepository
            .createQueryBuilder('user')
            .addSelect('user.password')
            .where('user.email = :email', { email })
            .getOne();
        if (!userWithPassword) {
            return null;
        }
        const userWithRelations = await this.findById(userWithPassword.id);
        if (!userWithRelations) {
            return null;
        }
        userWithRelations.password = userWithPassword.password;
        return userWithRelations;
    }
    async create(createUserDto, options) {
        const existingUser = await this.findByEmail(createUserDto.email);
        if (existingUser) {
            throw new common_1.ConflictException('El email ya está registrado');
        }
        const role = await this.roleService.findByNameOrFail(createUserDto.roleName ?? role_enum_1.RoleName.ESTUDIANTE);
        const user = this.userRepository.create({
            firstName: createUserDto.firstName,
            lastName: createUserDto.lastName,
            email: createUserDto.email,
            password: createUserDto.password,
            role,
            isActive: true,
            emailVerified: options?.emailVerified ?? true,
            emailConfirmationToken: null,
            emailConfirmationSentAt: null,
            instructorId: null,
        });
        if (role.name === role_enum_1.RoleName.ESTUDIANTE && createUserDto.instructorId) {
            const instructor = await this.validateInstructor(createUserDto.instructorId);
            user.instructorId = instructor.id;
            user.instructor = instructor;
        }
        const savedUser = await this.userRepository.save(user);
        return this.toPublicUser(savedUser);
    }
    async updateByAdmin(id, updateUserDto) {
        const user = await this.findByIdOrFail(id);
        if (updateUserDto.roleName) {
            const role = await this.roleService.findByNameOrFail(updateUserDto.roleName);
            user.role = role;
            if (role.name !== role_enum_1.RoleName.ESTUDIANTE) {
                user.instructorId = null;
                user.instructor = null;
            }
        }
        if (typeof updateUserDto.firstName === 'string') {
            user.firstName = updateUserDto.firstName;
        }
        if (typeof updateUserDto.lastName === 'string') {
            user.lastName = updateUserDto.lastName;
        }
        if (typeof updateUserDto.password === 'string') {
            user.password = updateUserDto.password;
        }
        if (typeof updateUserDto.isActive === 'boolean') {
            user.isActive = updateUserDto.isActive;
        }
        if (typeof updateUserDto.instructorId === 'string') {
            if (user.role.name !== role_enum_1.RoleName.ESTUDIANTE) {
                throw new common_1.BadRequestException('Solo los estudiantes pueden tener instructor asignado');
            }
            const instructor = await this.validateInstructor(updateUserDto.instructorId);
            user.instructorId = instructor.id;
            user.instructor = instructor;
        }
        const savedUser = await this.userRepository.save(user);
        return this.toPublicUser(savedUser);
    }
    async updateMyProfile(userId, updateProfileDto) {
        const user = await this.findByIdOrFail(userId);
        if (typeof updateProfileDto.firstName === 'string') {
            user.firstName = updateProfileDto.firstName;
        }
        if (typeof updateProfileDto.lastName === 'string') {
            user.lastName = updateProfileDto.lastName;
        }
        if (typeof updateProfileDto.password === 'string') {
            user.password = updateProfileDto.password;
        }
        if (typeof updateProfileDto.documentType === 'string') {
            const normalizedDocumentType = this.normalizeOptionalValue(updateProfileDto.documentType);
            if (!normalizedDocumentType) {
                user.documentType = null;
            }
            else {
                const validDocumentType = await this.validateIdentificationType(normalizedDocumentType);
                user.documentType = validDocumentType.code;
            }
        }
        if (typeof updateProfileDto.documentNumber === 'string') {
            user.documentNumber = this.normalizeOptionalValue(updateProfileDto.documentNumber);
        }
        if (typeof updateProfileDto.birthDate === 'string') {
            const normalizedBirthDate = updateProfileDto.birthDate.trim();
            user.birthDate = normalizedBirthDate.length > 0 ? normalizedBirthDate : null;
        }
        if (typeof updateProfileDto.gender === 'string') {
            user.gender = updateProfileDto.gender;
        }
        if (typeof updateProfileDto.nationality === 'string') {
            user.nationality = this.normalizeOptionalValue(updateProfileDto.nationality);
        }
        if (typeof updateProfileDto.maritalStatus === 'string') {
            user.maritalStatus = updateProfileDto.maritalStatus;
        }
        if (typeof updateProfileDto.residenceAddress === 'string') {
            user.residenceAddress = this.normalizeOptionalValue(updateProfileDto.residenceAddress);
        }
        if (typeof updateProfileDto.country === 'string') {
            user.country = this.normalizeOptionalValue(updateProfileDto.country);
        }
        if (typeof updateProfileDto.phoneNumber === 'string') {
            user.phoneNumber = this.normalizeOptionalValue(updateProfileDto.phoneNumber);
        }
        if (typeof updateProfileDto.occupation === 'string') {
            user.occupation = this.normalizeOptionalValue(updateProfileDto.occupation);
        }
        if (typeof updateProfileDto.bloodType === 'string') {
            user.bloodType = updateProfileDto.bloodType;
        }
        if (typeof updateProfileDto.departmentId === 'string') {
            const department = await this.validateDepartment(updateProfileDto.departmentId);
            user.departmentId = department.id;
            user.department = department;
            if (user.city && user.city.departmentId !== department.id) {
                user.cityId = null;
                user.city = null;
            }
        }
        if (typeof updateProfileDto.cityId === 'string') {
            const departmentId = updateProfileDto.departmentId ?? user.departmentId;
            if (!departmentId) {
                throw new common_1.BadRequestException('Debes seleccionar un departamento antes de seleccionar una ciudad');
            }
            const city = await this.validateCity(updateProfileDto.cityId, departmentId);
            user.cityId = city.id;
            user.city = city;
            user.departmentId = city.departmentId;
            if (!user.department || user.department.id !== city.departmentId) {
                user.department = await this.validateDepartment(city.departmentId);
            }
        }
        const savedUser = await this.userRepository.save(user);
        return this.toPublicUser(savedUser);
    }
    async assignInstructorToStudent(studentId, assignInstructorDto) {
        const student = await this.findByIdOrFail(studentId);
        if (student.role.name !== role_enum_1.RoleName.ESTUDIANTE) {
            throw new common_1.BadRequestException('Solo puedes asignar instructor a estudiantes');
        }
        if (!assignInstructorDto.instructorId) {
            student.instructorId = null;
            student.instructor = null;
            const updatedStudent = await this.userRepository.save(student);
            return this.toPublicUser(updatedStudent);
        }
        const instructor = await this.validateInstructor(assignInstructorDto.instructorId);
        student.instructorId = instructor.id;
        student.instructor = instructor;
        const updatedStudent = await this.userRepository.save(student);
        return this.toPublicUser(updatedStudent);
    }
    async deleteByAdmin(id) {
        const user = await this.findByIdOrFail(id);
        await this.userRepository.remove(user);
    }
    async deleteById(id) {
        await this.userRepository.delete(id);
    }
    async setEmailConfirmationToken(userId, token) {
        const user = await this.findByIdOrFail(userId);
        user.emailConfirmationToken = token;
        user.emailConfirmationSentAt = new Date();
        const savedUser = await this.userRepository.save(user);
        return this.toPublicUser(savedUser);
    }
    async markEmailAsVerified(user) {
        user.emailVerified = true;
        user.emailConfirmationToken = null;
        user.emailConfirmationSentAt = null;
        const savedUser = await this.userRepository.save(user);
        return this.toPublicUser(savedUser);
    }
    toPublicUser(user) {
        const normalizedBirthDate = this.normalizeBirthDate(user.birthDate);
        const age = this.calculateAge(normalizedBirthDate);
        const profileCompleted = this.isProfileCompleted(user);
        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            documentType: user.documentType ?? null,
            documentNumber: user.documentNumber ?? null,
            birthDate: normalizedBirthDate,
            age,
            gender: user.gender ?? null,
            nationality: user.nationality ?? null,
            maritalStatus: user.maritalStatus ?? null,
            residenceAddress: user.residenceAddress ?? null,
            country: user.country ?? null,
            phoneNumber: user.phoneNumber ?? null,
            occupation: user.occupation ?? null,
            bloodType: user.bloodType ?? null,
            departmentId: user.departmentId ?? null,
            cityId: user.cityId ?? null,
            department: user.department
                ? {
                    id: user.department.id,
                    code: user.department.code,
                    name: user.department.name,
                }
                : null,
            city: user.city
                ? {
                    id: user.city.id,
                    code: user.city.code,
                    name: user.city.name,
                    departmentId: user.city.departmentId,
                }
                : null,
            profileCompleted,
            isActive: user.isActive,
            emailVerified: user.emailVerified,
            role: {
                id: user.role.id,
                name: user.role.name,
                description: user.role.description ?? null,
            },
            instructorId: user.instructorId ?? null,
            instructor: user.instructor
                ? {
                    id: user.instructor.id,
                    firstName: user.instructor.firstName,
                    lastName: user.instructor.lastName,
                    email: user.instructor.email,
                }
                : null,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }
    async validateInstructor(instructorId) {
        const instructor = await this.findByIdOrFail(instructorId);
        if (instructor.role.name !== role_enum_1.RoleName.INSTRUCTOR) {
            throw new common_1.BadRequestException('El usuario seleccionado no es instructor');
        }
        if (!instructor.isActive) {
            throw new common_1.BadRequestException('No puedes asignar un instructor inactivo');
        }
        return instructor;
    }
    async validateDepartment(departmentId) {
        const department = await this.departmentRepository.findOne({
            where: { id: departmentId },
        });
        if (!department) {
            throw new common_1.BadRequestException('El departamento seleccionado no existe');
        }
        return department;
    }
    async validateIdentificationType(code) {
        const normalizedCode = code.trim().toUpperCase();
        const identificationType = await this.identificationTypeRepository.findOne({
            where: {
                code: normalizedCode,
                isActive: true,
            },
        });
        if (!identificationType) {
            throw new common_1.BadRequestException('El tipo de identificación seleccionado no existe');
        }
        return identificationType;
    }
    async validateCity(cityId, departmentId) {
        const city = await this.cityRepository.findOne({
            where: { id: cityId, departmentId },
        });
        if (!city) {
            throw new common_1.BadRequestException('La ciudad seleccionada no pertenece al departamento indicado');
        }
        return city;
    }
    normalizeOptionalValue(value) {
        const normalized = value.trim();
        return normalized.length > 0 ? normalized : null;
    }
    normalizeBirthDate(value) {
        if (!value) {
            return null;
        }
        if (value instanceof Date) {
            if (Number.isNaN(value.getTime())) {
                return null;
            }
            return value.toISOString().slice(0, 10);
        }
        const normalized = value.trim();
        if (normalized.length === 0) {
            return null;
        }
        return normalized.slice(0, 10);
    }
    calculateAge(birthDate) {
        if (!birthDate) {
            return null;
        }
        const parsedDate = new Date(`${birthDate}T00:00:00`);
        if (Number.isNaN(parsedDate.getTime())) {
            return null;
        }
        const today = new Date();
        let age = today.getFullYear() - parsedDate.getFullYear();
        const monthDiff = today.getMonth() - parsedDate.getMonth();
        if (monthDiff < 0 ||
            (monthDiff === 0 && today.getDate() < parsedDate.getDate())) {
            age -= 1;
        }
        return age >= 0 ? age : null;
    }
    isProfileCompleted(user) {
        const normalizedBirthDate = this.normalizeBirthDate(user.birthDate);
        const departmentValue = user.departmentId ?? user.department?.id ?? null;
        const cityValue = user.cityId ?? user.city?.id ?? null;
        const requiredValues = [
            user.firstName,
            user.lastName,
            user.documentType,
            user.documentNumber,
            normalizedBirthDate,
            user.gender,
            user.nationality,
            user.residenceAddress,
            user.country,
            user.phoneNumber,
            user.occupation,
            user.bloodType,
            departmentValue,
            cityValue,
        ];
        return requiredValues.every((value) => {
            if (typeof value !== 'string') {
                return false;
            }
            return value.trim().length > 0;
        });
    }
    async findUsersByOptions(pageOptionsDto, options) {
        const query = this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.role', 'role')
            .leftJoinAndSelect('user.instructor', 'instructor')
            .leftJoinAndSelect('user.department', 'department')
            .leftJoinAndSelect('user.city', 'city');
        const roleName = options?.roleName ?? pageOptionsDto.roleName;
        if (roleName) {
            query.andWhere('role.name = :roleName', { roleName });
        }
        if (options?.instructorId) {
            query.andWhere('user.instructorId = :instructorId', {
                instructorId: options.instructorId,
            });
        }
        const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();
        if (normalizedSearch) {
            const search = `%${normalizedSearch}%`;
            query.andWhere(new typeorm_2.Brackets((subQuery) => {
                subQuery
                    .where('LOWER(user.firstName) LIKE :search', { search })
                    .orWhere('LOWER(user.lastName) LIKE :search', { search })
                    .orWhere('LOWER(user.email) LIKE :search', { search })
                    .orWhere('LOWER(role.name) LIKE :search', { search });
            }));
        }
        if (options?.sortByName) {
            query.orderBy('user.firstName', 'ASC').addOrderBy('user.lastName', 'ASC');
        }
        else {
            query.orderBy('user.createdAt', 'DESC');
        }
        query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);
        const [items, itemCount] = await query.getManyAndCount();
        const pageMetaDto = new page_meta_dto_1.PageMetaDto({ pageOptionsDto, itemCount });
        return new page_dto_1.PageDto(items.map((item) => this.toPublicUser(item)), pageMetaDto);
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.UserEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(department_entity_1.DepartmentEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(city_entity_1.CityEntity)),
    __param(3, (0, typeorm_1.InjectRepository)(identification_type_entity_1.IdentificationTypeEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        role_service_1.RoleService])
], UserService);
//# sourceMappingURL=user.service.js.map
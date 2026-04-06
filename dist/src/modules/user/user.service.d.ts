import { Repository } from 'typeorm';
import { PageDto } from '../../common/dto/page.dto';
import { IdentificationTypeEntity } from '../identification-types/entities/identification-type.entity';
import { CityEntity } from '../locations/entities/city.entity';
import { DepartmentEntity } from '../locations/entities/department.entity';
import { RoleName } from '../role/role.enum';
import { RoleService } from '../role/role.service';
import { AssignInstructorDto } from './dto/assign-instructor.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserPageOptionsDto } from './dto/user-page-options.dto';
import { UserEntity } from './user.entity';
interface PublicRole {
    id: string;
    name: RoleName;
    description: string | null;
}
interface InstructorSummary {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
}
interface DepartmentSummary {
    id: string;
    code: string;
    name: string;
}
interface CitySummary {
    id: string;
    code: string;
    name: string;
    departmentId: string;
}
export interface PublicUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    documentType: string | null;
    documentNumber: string | null;
    birthDate: string | null;
    age: number | null;
    gender: string | null;
    nationality: string | null;
    maritalStatus: string | null;
    residenceAddress: string | null;
    country: string | null;
    phoneNumber: string | null;
    occupation: string | null;
    bloodType: string | null;
    departmentId: string | null;
    cityId: string | null;
    department: DepartmentSummary | null;
    city: CitySummary | null;
    profileCompleted: boolean;
    isActive: boolean;
    emailVerified: boolean;
    role: PublicRole;
    instructorId: string | null;
    instructor: InstructorSummary | null;
    createdAt: Date;
    updatedAt: Date;
}
interface CreateUserOptions {
    emailVerified?: boolean;
}
export interface UserStatsResponse {
    total: number;
    administrators: number;
    instructors: number;
    students: number;
}
export declare class UserService {
    private readonly userRepository;
    private readonly departmentRepository;
    private readonly cityRepository;
    private readonly identificationTypeRepository;
    private readonly roleService;
    constructor(userRepository: Repository<UserEntity>, departmentRepository: Repository<DepartmentEntity>, cityRepository: Repository<CityEntity>, identificationTypeRepository: Repository<IdentificationTypeEntity>, roleService: RoleService);
    findAll(pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>>;
    findInstructors(pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>>;
    findStudents(pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>>;
    findStudentsByInstructor(instructorId: string, pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>>;
    findPublicById(id: string): Promise<PublicUser>;
    getUserStats(): Promise<UserStatsResponse>;
    findById(id: string): Promise<UserEntity | null>;
    findByIdOrFail(id: string): Promise<UserEntity>;
    findByEmail(email: string): Promise<UserEntity | null>;
    findByEmailConfirmationToken(token: string): Promise<UserEntity | null>;
    findByEmailWithPassword(email: string): Promise<UserEntity | null>;
    create(createUserDto: CreateUserDto, options?: CreateUserOptions): Promise<PublicUser>;
    updateByAdmin(id: string, updateUserDto: UpdateUserDto): Promise<PublicUser>;
    updateMyProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<PublicUser>;
    assignInstructorToStudent(studentId: string, assignInstructorDto: AssignInstructorDto): Promise<PublicUser>;
    deleteByAdmin(id: string): Promise<void>;
    deleteById(id: string): Promise<void>;
    setEmailConfirmationToken(userId: string, token: string): Promise<PublicUser>;
    markEmailAsVerified(user: UserEntity): Promise<PublicUser>;
    toPublicUser(user: UserEntity): PublicUser;
    private validateInstructor;
    private validateDepartment;
    private validateIdentificationType;
    private validateCity;
    private normalizeOptionalValue;
    private normalizeBirthDate;
    private calculateAge;
    private isProfileCompleted;
    private findUsersByOptions;
}
export {};

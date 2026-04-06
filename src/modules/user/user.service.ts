import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';

import { PageDto } from '../../common/dto/page.dto';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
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

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(DepartmentEntity)
    private readonly departmentRepository: Repository<DepartmentEntity>,
    @InjectRepository(CityEntity)
    private readonly cityRepository: Repository<CityEntity>,
    @InjectRepository(IdentificationTypeEntity)
    private readonly identificationTypeRepository: Repository<IdentificationTypeEntity>,
    private readonly roleService: RoleService,
  ) {}

  async findAll(pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>> {
    return this.findUsersByOptions(pageOptionsDto);
  }

  async findInstructors(
    pageOptionsDto: UserPageOptionsDto,
  ): Promise<PageDto<PublicUser>> {
    return this.findUsersByOptions(pageOptionsDto, {
      roleName: RoleName.INSTRUCTOR,
      sortByName: true,
    });
  }

  async findStudents(
    pageOptionsDto: UserPageOptionsDto,
  ): Promise<PageDto<PublicUser>> {
    return this.findUsersByOptions(pageOptionsDto, {
      roleName: RoleName.ESTUDIANTE,
      sortByName: true,
    });
  }

  async findStudentsByInstructor(
    instructorId: string,
    pageOptionsDto: UserPageOptionsDto,
  ): Promise<PageDto<PublicUser>> {
    return this.findUsersByOptions(pageOptionsDto, {
      roleName: RoleName.ESTUDIANTE,
      instructorId,
      sortByName: true,
    });
  }

  async findPublicById(id: string): Promise<PublicUser> {
    const user = await this.findByIdOrFail(id);
    return this.toPublicUser(user);
  }

  async getUserStats(): Promise<UserStatsResponse> {
    const rows = await this.userRepository
      .createQueryBuilder('user')
      .leftJoin('user.role', 'role')
      .select('role.name', 'roleName')
      .addSelect('COUNT(user.id)', 'count')
      .groupBy('role.name')
      .getRawMany<{ roleName: RoleName; count: string }>();

    const stats: UserStatsResponse = {
      total: 0,
      administrators: 0,
      instructors: 0,
      students: 0,
    };

    for (const row of rows) {
      const count = Number(row.count) || 0;
      stats.total += count;

      if (row.roleName === RoleName.ADMINISTRADOR) {
        stats.administrators = count;
      } else if (row.roleName === RoleName.INSTRUCTOR) {
        stats.instructors = count;
      } else if (row.roleName === RoleName.ESTUDIANTE) {
        stats.students = count;
      }
    }

    return stats;
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.instructor', 'instructor')
      .leftJoinAndSelect('user.department', 'department')
      .leftJoinAndSelect('user.city', 'city')
      .where('user.id = :id', { id })
      .getOne();
  }

  async findByIdOrFail(id: string): Promise<UserEntity> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findByEmailConfirmationToken(
    token: string,
  ): Promise<UserEntity | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.instructor', 'instructor')
      .leftJoinAndSelect('user.department', 'department')
      .leftJoinAndSelect('user.city', 'city')
      .where('user.emailConfirmationToken = :token', { token })
      .getOne();
  }

  async findByEmailWithPassword(email: string): Promise<UserEntity | null> {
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

  async create(
    createUserDto: CreateUserDto,
    options?: CreateUserOptions,
  ): Promise<PublicUser> {
    const existingUser = await this.findByEmail(createUserDto.email);

    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    const role = await this.roleService.findByNameOrFail(
      createUserDto.roleName ?? RoleName.ESTUDIANTE,
    );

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

    if (role.name === RoleName.ESTUDIANTE && createUserDto.instructorId) {
      const instructor = await this.validateInstructor(createUserDto.instructorId);
      user.instructorId = instructor.id;
      user.instructor = instructor;
    }

    const savedUser = await this.userRepository.save(user);

    return this.toPublicUser(savedUser);
  }

  async updateByAdmin(id: string, updateUserDto: UpdateUserDto): Promise<PublicUser> {
    const user = await this.findByIdOrFail(id);

    if (updateUserDto.roleName) {
      const role = await this.roleService.findByNameOrFail(updateUserDto.roleName);
      user.role = role;

      if (role.name !== RoleName.ESTUDIANTE) {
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
      if (user.role.name !== RoleName.ESTUDIANTE) {
        throw new BadRequestException(
          'Solo los estudiantes pueden tener instructor asignado',
        );
      }

      const instructor = await this.validateInstructor(updateUserDto.instructorId);
      user.instructorId = instructor.id;
      user.instructor = instructor;
    }

    const savedUser = await this.userRepository.save(user);

    return this.toPublicUser(savedUser);
  }

  async updateMyProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<PublicUser> {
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
      const normalizedDocumentType = this.normalizeOptionalValue(
        updateProfileDto.documentType,
      );

      if (!normalizedDocumentType) {
        user.documentType = null;
      } else {
        const validDocumentType = await this.validateIdentificationType(
          normalizedDocumentType,
        );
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
      user.residenceAddress = this.normalizeOptionalValue(
        updateProfileDto.residenceAddress,
      );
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
        throw new BadRequestException(
          'Debes seleccionar un departamento antes de seleccionar una ciudad',
        );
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

  async assignInstructorToStudent(
    studentId: string,
    assignInstructorDto: AssignInstructorDto,
  ): Promise<PublicUser> {
    const student = await this.findByIdOrFail(studentId);

    if (student.role.name !== RoleName.ESTUDIANTE) {
      throw new BadRequestException('Solo puedes asignar instructor a estudiantes');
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

  async deleteByAdmin(id: string): Promise<void> {
    const user = await this.findByIdOrFail(id);
    await this.userRepository.remove(user);
  }

  async deleteById(id: string): Promise<void> {
    await this.userRepository.delete(id);
  }

  async setEmailConfirmationToken(
    userId: string,
    token: string,
  ): Promise<PublicUser> {
    const user = await this.findByIdOrFail(userId);

    user.emailConfirmationToken = token;
    user.emailConfirmationSentAt = new Date();

    const savedUser = await this.userRepository.save(user);

    return this.toPublicUser(savedUser);
  }

  async markEmailAsVerified(user: UserEntity): Promise<PublicUser> {
    user.emailVerified = true;
    user.emailConfirmationToken = null;
    user.emailConfirmationSentAt = null;

    const savedUser = await this.userRepository.save(user);

    return this.toPublicUser(savedUser);
  }

  toPublicUser(user: UserEntity): PublicUser {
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
        name: user.role.name as RoleName,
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

  private async validateInstructor(instructorId: string): Promise<UserEntity> {
    const instructor = await this.findByIdOrFail(instructorId);

    if (instructor.role.name !== RoleName.INSTRUCTOR) {
      throw new BadRequestException('El usuario seleccionado no es instructor');
    }

    if (!instructor.isActive) {
      throw new BadRequestException('No puedes asignar un instructor inactivo');
    }

    return instructor;
  }

  private async validateDepartment(departmentId: string): Promise<DepartmentEntity> {
    const department = await this.departmentRepository.findOne({
      where: { id: departmentId },
    });

    if (!department) {
      throw new BadRequestException('El departamento seleccionado no existe');
    }

    return department;
  }

  private async validateIdentificationType(
    code: string,
  ): Promise<IdentificationTypeEntity> {
    const normalizedCode = code.trim().toUpperCase();

    const identificationType = await this.identificationTypeRepository.findOne({
      where: {
        code: normalizedCode,
        isActive: true,
      },
    });

    if (!identificationType) {
      throw new BadRequestException(
        'El tipo de identificación seleccionado no existe',
      );
    }

    return identificationType;
  }

  private async validateCity(
    cityId: string,
    departmentId: string,
  ): Promise<CityEntity> {
    const city = await this.cityRepository.findOne({
      where: { id: cityId, departmentId },
    });

    if (!city) {
      throw new BadRequestException(
        'La ciudad seleccionada no pertenece al departamento indicado',
      );
    }

    return city;
  }

  private normalizeOptionalValue(value: string): string | null {
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : null;
  }

  private normalizeBirthDate(value: string | Date | null): string | null {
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

  private calculateAge(birthDate: string | null): number | null {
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

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < parsedDate.getDate())
    ) {
      age -= 1;
    }

    return age >= 0 ? age : null;
  }

  private isProfileCompleted(user: UserEntity): boolean {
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

  private async findUsersByOptions(
    pageOptionsDto: UserPageOptionsDto,
    options?: {
      roleName?: RoleName;
      instructorId?: string;
      sortByName?: boolean;
    },
  ): Promise<PageDto<PublicUser>> {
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
      query.andWhere(
        new Brackets((subQuery) => {
          subQuery
            .where('LOWER(user.firstName) LIKE :search', { search })
            .orWhere('LOWER(user.lastName) LIKE :search', { search })
            .orWhere('LOWER(user.email) LIKE :search', { search })
            .orWhere('LOWER(role.name) LIKE :search', { search });
        }),
      );
    }

    if (options?.sortByName) {
      query.orderBy('user.firstName', 'ASC').addOrderBy('user.lastName', 'ASC');
    } else {
      query.orderBy('user.createdAt', 'DESC');
    }

    query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);

    const [items, itemCount] = await query.getManyAndCount();
    const pageMetaDto = new PageMetaDto({ pageOptionsDto, itemCount });

    return new PageDto(
      items.map((item) => this.toPublicUser(item)),
      pageMetaDto,
    );
  }
}

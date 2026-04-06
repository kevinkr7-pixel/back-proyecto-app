import * as bcrypt from 'bcryptjs';
import {
  AfterLoad,
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

import { AppBaseEntity } from '../../common/entities/app-base.entity';
import { InstructorSubjectEntity } from '../academic/entities/instructor-subject.entity';
import { CityEntity } from '../locations/entities/city.entity';
import { DepartmentEntity } from '../locations/entities/department.entity';
import { RoleEntity } from '../role/role.entity';

@Entity({ name: 'users' })
export class UserEntity extends AppBaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ select: false })
  password: string;

  previousPassword?: string;

  @AfterLoad()
  loadPreviousPassword(): void {
    this.previousPassword = this.password;
  }

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword(): Promise<void> {
    if (!this.password) {
      return;
    }

    if (this.previousPassword === this.password) {
      return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column({
    name: 'document_type',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  documentType: string | null;

  @Column({
    name: 'document_number',
    type: 'varchar',
    length: 40,
    nullable: true,
  })
  documentNumber: string | null;

  @Column({
    name: 'birth_date',
    type: 'date',
    nullable: true,
  })
  birthDate: string | null;

  @Column({
    name: 'gender',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  gender: string | null;

  @Column({
    name: 'nationality',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  nationality: string | null;

  @Column({
    name: 'marital_status',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  maritalStatus: string | null;

  @Column({
    name: 'residence_address',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  residenceAddress: string | null;

  @Column({
    name: 'country',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  country: string | null;

  @Column({
    name: 'phone_number',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  phoneNumber: string | null;

  @Column({
    name: 'occupation',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  occupation: string | null;

  @Column({
    name: 'blood_type',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  bloodType: string | null;

  @Column({ name: 'departmentId', type: 'varchar', length: 36, nullable: true })
  departmentId: string | null;

  @ManyToOne(() => DepartmentEntity, {
    nullable: true,
    onDelete: 'SET NULL',
    eager: false,
  })
  @JoinColumn({ name: 'departmentId' })
  department: DepartmentEntity | null;

  @Column({ name: 'cityId', type: 'varchar', length: 36, nullable: true })
  cityId: string | null;

  @ManyToOne(() => CityEntity, {
    nullable: true,
    onDelete: 'SET NULL',
    eager: false,
  })
  @JoinColumn({ name: 'cityId' })
  city: CityEntity | null;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'email_verified', default: false })
  emailVerified: boolean;

  @Column({
    name: 'email_confirmation_token',
    type: 'varchar',
    length: 128,
    nullable: true,
  })
  emailConfirmationToken: string | null;

  @Column({
    name: 'email_confirmation_sent_at',
    type: 'datetime',
    nullable: true,
  })
  emailConfirmationSentAt: Date | null;

  @ManyToOne(() => RoleEntity, (role) => role.users, {
    eager: true,
    nullable: false,
  })
  role: RoleEntity;

  @Column({ name: 'instructorId', type: 'varchar', length: 36, nullable: true })
  instructorId: string | null;

  @ManyToOne(() => UserEntity, (user) => user.students, {
    nullable: true,
    onDelete: 'SET NULL',
    eager: false,
  })
  @JoinColumn({ name: 'instructorId' })
  instructor: UserEntity | null;

  @OneToMany(() => UserEntity, (user) => user.instructor)
  students: UserEntity[];

  @OneToMany(
    () => InstructorSubjectEntity,
    (instructorSubject) => instructorSubject.instructor,
  )
  instructorSubjects: InstructorSubjectEntity[];
}

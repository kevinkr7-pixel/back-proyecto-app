import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';
import { UserEntity } from '../../user/user.entity';
import { InstructorProgramEntity } from './instructor-program.entity';
import { StudentProgramEntity } from './student-program.entity';
import { SubjectEntity } from './subject.entity';

@Entity({ name: 'programs' })
@Index('IDX_PROGRAMS_CREATED_BY_USER_ID', ['createdByUserId'])
export class ProgramEntity extends AppBaseEntity {
  @Column({ length: 140, unique: true })
  name: string;

  @Column({ length: 60, unique: true })
  code: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'createdByUserId', type: 'varchar', length: 36, nullable: true })
  createdByUserId: string | null;

  @ManyToOne(() => UserEntity, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'createdByUserId' })
  createdByUser: UserEntity | null;

  @OneToMany(() => SubjectEntity, (subject) => subject.program)
  subjects: SubjectEntity[];

  @OneToMany(
    () => InstructorProgramEntity,
    (instructorProgram) => instructorProgram.program,
  )
  instructorPrograms: InstructorProgramEntity[];

  @OneToMany(() => StudentProgramEntity, (studentProgram) => studentProgram.program)
  studentPrograms: StudentProgramEntity[];
}

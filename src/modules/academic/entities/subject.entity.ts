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
import { InstructorSubjectEntity } from './instructor-subject.entity';
import { ProgramEntity } from './program.entity';

@Entity({ name: 'subjects' })
@Index('IDX_SUBJECTS_PROGRAM_ID', ['programId'])
@Index('IDX_SUBJECTS_CREATED_BY_USER_ID', ['createdByUserId'])
@Index('UQ_SUBJECTS_PROGRAM_CODE', ['programId', 'code'], { unique: true })
export class SubjectEntity extends AppBaseEntity {
  @Column({ name: 'programId', type: 'varchar', length: 36 })
  programId: string;

  @ManyToOne(() => ProgramEntity, (program) => program.subjects, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'programId' })
  program: ProgramEntity;

  @Column({ length: 140 })
  name: string;

  @Column({ length: 60 })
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

  @OneToMany(
    () => InstructorSubjectEntity,
    (instructorSubject) => instructorSubject.subject,
  )
  instructorSubjects: InstructorSubjectEntity[];
}

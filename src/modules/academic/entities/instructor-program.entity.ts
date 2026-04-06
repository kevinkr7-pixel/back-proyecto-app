import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';
import { UserEntity } from '../../user/user.entity';
import { ProgramEntity } from './program.entity';

@Entity({ name: 'instructor_programs' })
@Index('IDX_INSTRUCTOR_PROGRAMS_INSTRUCTOR_ID', ['instructorId'])
@Index('IDX_INSTRUCTOR_PROGRAMS_PROGRAM_ID', ['programId'])
@Index('UQ_INSTRUCTOR_PROGRAMS', ['instructorId', 'programId'], { unique: true })
export class InstructorProgramEntity extends AppBaseEntity {
  @Column({ name: 'instructorId', type: 'varchar', length: 36 })
  instructorId: string;

  @ManyToOne(() => UserEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'instructorId' })
  instructor: UserEntity;

  @Column({ name: 'programId', type: 'varchar', length: 36 })
  programId: string;

  @ManyToOne(() => ProgramEntity, (program) => program.instructorPrograms, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'programId' })
  program: ProgramEntity;
}

import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';
import { UserEntity } from '../../user/user.entity';
import { ProgramEntity } from './program.entity';

@Entity({ name: 'student_programs' })
@Index('IDX_STUDENT_PROGRAMS_STUDENT_ID', ['studentId'])
@Index('IDX_STUDENT_PROGRAMS_PROGRAM_ID', ['programId'])
@Index('UQ_STUDENT_PROGRAMS', ['studentId', 'programId'], { unique: true })
export class StudentProgramEntity extends AppBaseEntity {
  @Column({ name: 'studentId', type: 'varchar', length: 36 })
  studentId: string;

  @ManyToOne(() => UserEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'studentId' })
  student: UserEntity;

  @Column({ name: 'programId', type: 'varchar', length: 36 })
  programId: string;

  @ManyToOne(() => ProgramEntity, (program) => program.studentPrograms, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'programId' })
  program: ProgramEntity;
}

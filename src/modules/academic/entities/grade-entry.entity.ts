import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';
import { UserEntity } from '../../user/user.entity';
import { ProgramEntity } from './program.entity';
import { SubjectEntity } from './subject.entity';
import { ActivityEntity } from './activity.entity';

@Entity({ name: 'academic_grade_entries' })
@Index('IDX_GRADE_ENTRIES_INSTRUCTOR_ID', ['instructorId'])
@Index('IDX_GRADE_ENTRIES_STUDENT_ID', ['studentId'])
@Index('IDX_GRADE_ENTRIES_SUBJECT_ID', ['subjectId'])
@Index('IDX_GRADE_ENTRIES_PROGRAM_ID', ['programId'])
@Index('IDX_GRADE_ENTRIES_STUDENT_SUBJECT', ['studentId', 'subjectId'])
@Index('IDX_GRADE_ENTRIES_ACTIVITY_ID', ['activityId'])
@Index('UQ_GRADE_ENTRIES_ACTIVITY_STUDENT', ['activityId', 'studentId'], {
  unique: true,
})
export class GradeEntryEntity extends AppBaseEntity {
  @Column({ name: 'instructorId', type: 'varchar', length: 36 })
  instructorId: string;

  @ManyToOne(() => UserEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'instructorId' })
  instructor: UserEntity;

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

  @ManyToOne(() => ProgramEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'programId' })
  program: ProgramEntity;

  @Column({ name: 'subjectId', type: 'varchar', length: 36 })
  subjectId: string;

  @ManyToOne(() => SubjectEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subjectId' })
  subject: SubjectEntity;

  @Column({ name: 'activityId', type: 'varchar', length: 36, nullable: true })
  activityId: string | null;

  @ManyToOne(() => ActivityEntity, {
    nullable: true,
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'activityId' })
  activity: ActivityEntity | null;

  @Column({ length: 180 })
  title: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  percentage: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  score: number;

  @Column({ type: 'text', nullable: true })
  observations: string | null;
}

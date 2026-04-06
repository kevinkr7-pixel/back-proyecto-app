import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';
import { UserEntity } from '../../user/user.entity';
import { ProgramEntity } from './program.entity';
import { SubjectEntity } from './subject.entity';

@Entity({ name: 'academic_activities' })
@Index('IDX_ACADEMIC_ACTIVITIES_INSTRUCTOR_ID', ['instructorId'])
@Index('IDX_ACADEMIC_ACTIVITIES_PROGRAM_ID', ['programId'])
@Index('IDX_ACADEMIC_ACTIVITIES_SUBJECT_ID', ['subjectId'])
@Index('IDX_ACADEMIC_ACTIVITIES_PROGRAM_SUBJECT', ['programId', 'subjectId'])
export class ActivityEntity extends AppBaseEntity {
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

  @Column({ length: 180 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'int', default: 1 })
  semester: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  percentage: number | null;

  @Column({ name: 'due_date', type: 'datetime', nullable: true })
  dueDate: Date | null;

  @Column({ name: 'attachment_url', type: 'text', nullable: true })
  attachmentUrl: string | null;

  @Column({ name: 'attachment_name', type: 'varchar', length: 255, nullable: true })
  attachmentName: string | null;

  @Column({
    name: 'attachment_mime_type',
    type: 'varchar',
    length: 160,
    nullable: true,
  })
  attachmentMimeType: string | null;

  @Column({ name: 'attachment_size', type: 'int', nullable: true })
  attachmentSize: number | null;
}

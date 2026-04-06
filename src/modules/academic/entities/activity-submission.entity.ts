import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';
import { UserEntity } from '../../user/user.entity';
import { ActivityEntity } from './activity.entity';
import { ProgramEntity } from './program.entity';
import { SubjectEntity } from './subject.entity';

export type ActivitySubmissionStatus = 'submitted' | 'reviewed';

@Entity({ name: 'academic_activity_submissions' })
@Index('UQ_ACTIVITY_SUBMISSIONS_ACTIVITY_STUDENT', ['activityId', 'studentId'], {
  unique: true,
})
@Index('IDX_ACTIVITY_SUBMISSIONS_ACTIVITY_ID', ['activityId'])
@Index('IDX_ACTIVITY_SUBMISSIONS_STUDENT_ID', ['studentId'])
@Index('IDX_ACTIVITY_SUBMISSIONS_INSTRUCTOR_ID', ['instructorId'])
@Index('IDX_ACTIVITY_SUBMISSIONS_PROGRAM_ID', ['programId'])
@Index('IDX_ACTIVITY_SUBMISSIONS_SUBJECT_ID', ['subjectId'])
@Index('IDX_ACTIVITY_SUBMISSIONS_SUBMITTED_AT', ['submittedAt'])
export class ActivitySubmissionEntity extends AppBaseEntity {
  @Column({ name: 'activityId', type: 'varchar', length: 36 })
  activityId: string;

  @ManyToOne(() => ActivityEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'activityId' })
  activity: ActivityEntity;

  @Column({ name: 'studentId', type: 'varchar', length: 36 })
  studentId: string;

  @ManyToOne(() => UserEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'studentId' })
  student: UserEntity;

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

  @Column({ type: 'varchar', length: 24, default: 'submitted' })
  status: ActivitySubmissionStatus;

  @Column({ name: 'submission_text', type: 'text', nullable: true })
  submissionText: string | null;

  @Column({ name: 'attachment_url', type: 'text', nullable: true })
  attachmentUrl: string | null;

  @Column({ name: 'attachment_name', type: 'varchar', length: 180, nullable: true })
  attachmentName: string | null;

  @Column({ name: 'submitted_at', type: 'datetime', nullable: true })
  submittedAt: Date | null;

  @Column({ name: 'reviewed_at', type: 'datetime', nullable: true })
  reviewedAt: Date | null;

  @Column({ name: 'teacher_feedback', type: 'text', nullable: true })
  teacherFeedback: string | null;
}

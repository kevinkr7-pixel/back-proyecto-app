import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';
import { UserEntity } from '../../user/user.entity';
import { SubjectEntity } from './subject.entity';

@Entity({ name: 'instructor_subjects' })
@Index('IDX_INSTRUCTOR_SUBJECTS_INSTRUCTOR_ID', ['instructorId'])
@Index('IDX_INSTRUCTOR_SUBJECTS_SUBJECT_ID', ['subjectId'])
@Index('UQ_INSTRUCTOR_SUBJECTS', ['instructorId', 'subjectId'], {
  unique: true,
})
export class InstructorSubjectEntity extends AppBaseEntity {
  @Column({ name: 'instructorId', type: 'varchar', length: 36 })
  instructorId: string;

  @ManyToOne(() => UserEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'instructorId' })
  instructor: UserEntity;

  @Column({ name: 'subjectId', type: 'varchar', length: 36 })
  subjectId: string;

  @ManyToOne(() => SubjectEntity, (subject) => subject.instructorSubjects, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subjectId' })
  subject: SubjectEntity;
}

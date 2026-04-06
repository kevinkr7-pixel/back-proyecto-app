import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MailModule } from '../mail/mail.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ProgramsModule } from '../programs/programs.module';
import { UserEntity } from '../user/user.entity';
import { AcademicController } from './academic.controller';
import { AcademicService } from './academic.service';
import { ActivityEntity } from './entities/activity.entity';
import { ActivitySubmissionEntity } from './entities/activity-submission.entity';
import { GradeEntryEntity } from './entities/grade-entry.entity';
import { InstructorProgramEntity } from './entities/instructor-program.entity';
import { InstructorSubjectEntity } from './entities/instructor-subject.entity';
import { StudentProgramEntity } from './entities/student-program.entity';
import { SubjectEntity } from './entities/subject.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InstructorProgramEntity,
      StudentProgramEntity,
      InstructorSubjectEntity,
      SubjectEntity,
      GradeEntryEntity,
      ActivityEntity,
      ActivitySubmissionEntity,
      UserEntity,
    ]),
    ProgramsModule,
    MailModule,
    NotificationsModule,
  ],
  controllers: [AcademicController],
  providers: [AcademicService],
  exports: [AcademicService, TypeOrmModule],
})
export class AcademicModule {}

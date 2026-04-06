import 'reflect-metadata';

import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';

import { InstructorProgramEntity } from './src/modules/academic/entities/instructor-program.entity';
import { InstructorSubjectEntity } from './src/modules/academic/entities/instructor-subject.entity';
import { ProgramEntity } from './src/modules/academic/entities/program.entity';
import { StudentProgramEntity } from './src/modules/academic/entities/student-program.entity';
import { SubjectEntity } from './src/modules/academic/entities/subject.entity';
import { GradeEntryEntity } from './src/modules/academic/entities/grade-entry.entity';
import { ActivityEntity } from './src/modules/academic/entities/activity.entity';
import { ActivitySubmissionEntity } from './src/modules/academic/entities/activity-submission.entity';
import { IdentificationTypeEntity } from './src/modules/identification-types/entities/identification-type.entity';
import { CityEntity } from './src/modules/locations/entities/city.entity';
import { DepartmentEntity } from './src/modules/locations/entities/department.entity';
import { NotificationEntity } from './src/modules/notifications/entities/notification.entity';
import { RoleEntity } from './src/modules/role/role.entity';
import { UserEntity } from './src/modules/user/user.entity';

dotenv.config();

const dbType = (process.env.DB_TYPE ?? 'sqlite') as 'sqlite' | 'mysql';
const dbSslEnabled = (process.env.DB_SSL ?? 'false') === 'true';

export default new DataSource(
  dbType === 'mysql'
    ? {
        type: 'mysql',
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 3306),
        username: process.env.DB_USERNAME ?? 'root',
        password: process.env.DB_PASSWORD ?? '',
        database: process.env.DB_DATABASE ?? 'sena_platform',
        ssl: dbSslEnabled ? { rejectUnauthorized: false } : false,
        entities: [
          UserEntity,
          RoleEntity,
          ProgramEntity,
          SubjectEntity,
          DepartmentEntity,
          CityEntity,
          IdentificationTypeEntity,
          InstructorProgramEntity,
          StudentProgramEntity,
          InstructorSubjectEntity,
          GradeEntryEntity,
          ActivityEntity,
          ActivitySubmissionEntity,
          NotificationEntity,
        ],
        migrations: ['src/database/migrations/*{.ts,.js}'],
        synchronize: false,
      }
    : {
        type: 'sqlite',
        database: process.env.DB_SQLITE_PATH ?? 'database.sqlite',
        entities: [
          UserEntity,
          RoleEntity,
          ProgramEntity,
          SubjectEntity,
          DepartmentEntity,
          CityEntity,
          IdentificationTypeEntity,
          InstructorProgramEntity,
          StudentProgramEntity,
          InstructorSubjectEntity,
          GradeEntryEntity,
          ActivityEntity,
          ActivitySubmissionEntity,
          NotificationEntity,
        ],
        migrations: ['src/database/migrations/*{.ts,.js}'],
        synchronize: false,
      },
);

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'crypto';
import { join } from 'path';

import { CommonModule } from './common/common.module';
import { SeedModule } from './database/seed/seed.module';
import { AcademicModule } from './modules/academic/academic.module';
import { ActivityEntity } from './modules/academic/entities/activity.entity';
import { ActivitySubmissionEntity } from './modules/academic/entities/activity-submission.entity';
import { GradeEntryEntity } from './modules/academic/entities/grade-entry.entity';
import { InstructorProgramEntity } from './modules/academic/entities/instructor-program.entity';
import { InstructorSubjectEntity } from './modules/academic/entities/instructor-subject.entity';
import { ProgramEntity } from './modules/academic/entities/program.entity';
import { StudentProgramEntity } from './modules/academic/entities/student-program.entity';
import { SubjectEntity } from './modules/academic/entities/subject.entity';
import { AuthModule } from './modules/auth/auth.module';
import { CitiesModule } from './modules/cities/cities.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { IdentificationTypeEntity } from './modules/identification-types/entities/identification-type.entity';
import { IdentificationTypesModule } from './modules/identification-types/identification-types.module';
import { CityEntity } from './modules/locations/entities/city.entity';
import { DepartmentEntity } from './modules/locations/entities/department.entity';
import { LocationsModule } from './modules/locations/locations.module';
import { NotificationEntity } from './modules/notifications/entities/notification.entity';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ProgramsModule } from './modules/programs/programs.module';
import { RoleEntity } from './modules/role/role.entity';
import { RoleModule } from './modules/role/role.module';
import { SubjectsModule } from './modules/subjects/subjects.module';
import { UserEntity } from './modules/user/user.entity';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    CommonModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        pinoHttp: {
          autoLogging: true,
          customProps: () => ({
            context: 'HTTP',
          }),
          genReqId: () => randomUUID(),
          serializers: {
            req: (req) => ({
              method: req.method,
              url: req.url,
              id: req.id,
            }),
            res: (res) => ({
              statusCode: res.statusCode,
            }),
          },
          transport:
            configService.get('NODE_ENV', 'development') === 'production'
              ? undefined
              : {
                  target: 'pino-pretty',
                  options: {
                    colorize: true,
                    singleLine: true,
                    translateTime: 'HH:MM:ss.l',
                  },
                },
        },
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
        const dbType = configService.get<'sqlite' | 'mysql'>('DB_TYPE', 'sqlite');
        const migrationsRun =
          configService.get('DB_MIGRATIONS_RUN', 'true') === 'true';
        const dbSslEnabled = configService.get('DB_SSL', 'false') === 'true';

        const baseConfig: Partial<TypeOrmModuleOptions> = {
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
          synchronize: configService.get('DB_SYNC', 'false') === 'true',
          migrationsRun,
          migrations: [join(__dirname, 'database/migrations/*{.ts,.js}')],
        };

        if (dbType === 'mysql') {
          return {
            ...baseConfig,
            type: 'mysql',
            host: configService.get('DB_HOST', 'localhost'),
            port: Number(configService.get('DB_PORT', 3306)),
            username: configService.get('DB_USERNAME', 'root'),
            password: configService.get('DB_PASSWORD', ''),
            database: configService.get('DB_DATABASE', 'sena_platform'),
            ssl: dbSslEnabled ? { rejectUnauthorized: false } : false,
          } as TypeOrmModuleOptions;
        }

        return {
          ...baseConfig,
          type: 'sqlite',
          database: configService.get('DB_SQLITE_PATH', 'database.sqlite'),
        } as TypeOrmModuleOptions;
      },
    }),
    RoleModule,
    UserModule,
    AuthModule,
    ProgramsModule,
    SubjectsModule,
    AcademicModule,
    NotificationsModule,
    LocationsModule,
    DepartmentsModule,
    CitiesModule,
    IdentificationTypesModule,
    SeedModule,
  ],
})
export class AppModule {}

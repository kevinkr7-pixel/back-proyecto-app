"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const nestjs_pino_1 = require("nestjs-pino");
const crypto_1 = require("crypto");
const path_1 = require("path");
const common_module_1 = require("./common/common.module");
const seed_module_1 = require("./database/seed/seed.module");
const academic_module_1 = require("./modules/academic/academic.module");
const activity_entity_1 = require("./modules/academic/entities/activity.entity");
const activity_submission_entity_1 = require("./modules/academic/entities/activity-submission.entity");
const grade_entry_entity_1 = require("./modules/academic/entities/grade-entry.entity");
const instructor_program_entity_1 = require("./modules/academic/entities/instructor-program.entity");
const instructor_subject_entity_1 = require("./modules/academic/entities/instructor-subject.entity");
const program_entity_1 = require("./modules/academic/entities/program.entity");
const student_program_entity_1 = require("./modules/academic/entities/student-program.entity");
const subject_entity_1 = require("./modules/academic/entities/subject.entity");
const auth_module_1 = require("./modules/auth/auth.module");
const cities_module_1 = require("./modules/cities/cities.module");
const departments_module_1 = require("./modules/departments/departments.module");
const identification_type_entity_1 = require("./modules/identification-types/entities/identification-type.entity");
const identification_types_module_1 = require("./modules/identification-types/identification-types.module");
const city_entity_1 = require("./modules/locations/entities/city.entity");
const department_entity_1 = require("./modules/locations/entities/department.entity");
const locations_module_1 = require("./modules/locations/locations.module");
const notification_entity_1 = require("./modules/notifications/entities/notification.entity");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const programs_module_1 = require("./modules/programs/programs.module");
const role_entity_1 = require("./modules/role/role.entity");
const role_module_1 = require("./modules/role/role.module");
const subjects_module_1 = require("./modules/subjects/subjects.module");
const user_entity_1 = require("./modules/user/user.entity");
const user_module_1 = require("./modules/user/user.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            common_module_1.CommonModule,
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: ['.env'],
            }),
            nestjs_pino_1.LoggerModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    pinoHttp: {
                        autoLogging: true,
                        customProps: () => ({
                            context: 'HTTP',
                        }),
                        genReqId: () => (0, crypto_1.randomUUID)(),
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
                        transport: configService.get('NODE_ENV', 'development') === 'production'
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
            typeorm_1.TypeOrmModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const dbType = configService.get('DB_TYPE', 'sqlite');
                    const migrationsRun = configService.get('DB_MIGRATIONS_RUN', 'true') === 'true';
                    const dbSslEnabled = configService.get('DB_SSL', 'false') === 'true';
                    const baseConfig = {
                        entities: [
                            user_entity_1.UserEntity,
                            role_entity_1.RoleEntity,
                            program_entity_1.ProgramEntity,
                            subject_entity_1.SubjectEntity,
                            department_entity_1.DepartmentEntity,
                            city_entity_1.CityEntity,
                            identification_type_entity_1.IdentificationTypeEntity,
                            instructor_program_entity_1.InstructorProgramEntity,
                            student_program_entity_1.StudentProgramEntity,
                            instructor_subject_entity_1.InstructorSubjectEntity,
                            grade_entry_entity_1.GradeEntryEntity,
                            activity_entity_1.ActivityEntity,
                            activity_submission_entity_1.ActivitySubmissionEntity,
                            notification_entity_1.NotificationEntity,
                        ],
                        synchronize: configService.get('DB_SYNC', 'false') === 'true',
                        migrationsRun,
                        migrations: [(0, path_1.join)(__dirname, 'database/migrations/*{.ts,.js}')],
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
                        };
                    }
                    return {
                        ...baseConfig,
                        type: 'sqlite',
                        database: configService.get('DB_SQLITE_PATH', 'database.sqlite'),
                    };
                },
            }),
            role_module_1.RoleModule,
            user_module_1.UserModule,
            auth_module_1.AuthModule,
            programs_module_1.ProgramsModule,
            subjects_module_1.SubjectsModule,
            academic_module_1.AcademicModule,
            notifications_module_1.NotificationsModule,
            locations_module_1.LocationsModule,
            departments_module_1.DepartmentsModule,
            cities_module_1.CitiesModule,
            identification_types_module_1.IdentificationTypesModule,
            seed_module_1.SeedModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map
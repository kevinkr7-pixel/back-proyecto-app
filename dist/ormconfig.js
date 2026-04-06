"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const dotenv = __importStar(require("dotenv"));
const typeorm_1 = require("typeorm");
const instructor_program_entity_1 = require("./src/modules/academic/entities/instructor-program.entity");
const instructor_subject_entity_1 = require("./src/modules/academic/entities/instructor-subject.entity");
const program_entity_1 = require("./src/modules/academic/entities/program.entity");
const student_program_entity_1 = require("./src/modules/academic/entities/student-program.entity");
const subject_entity_1 = require("./src/modules/academic/entities/subject.entity");
const grade_entry_entity_1 = require("./src/modules/academic/entities/grade-entry.entity");
const activity_entity_1 = require("./src/modules/academic/entities/activity.entity");
const activity_submission_entity_1 = require("./src/modules/academic/entities/activity-submission.entity");
const identification_type_entity_1 = require("./src/modules/identification-types/entities/identification-type.entity");
const city_entity_1 = require("./src/modules/locations/entities/city.entity");
const department_entity_1 = require("./src/modules/locations/entities/department.entity");
const notification_entity_1 = require("./src/modules/notifications/entities/notification.entity");
const role_entity_1 = require("./src/modules/role/role.entity");
const user_entity_1 = require("./src/modules/user/user.entity");
dotenv.config();
const dbType = (process.env.DB_TYPE ?? 'sqlite');
const dbSslEnabled = (process.env.DB_SSL ?? 'false') === 'true';
exports.default = new typeorm_1.DataSource(dbType === 'mysql'
    ? {
        type: 'mysql',
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 3306),
        username: process.env.DB_USERNAME ?? 'root',
        password: process.env.DB_PASSWORD ?? '',
        database: process.env.DB_DATABASE ?? 'sena_platform',
        ssl: dbSslEnabled ? { rejectUnauthorized: false } : false,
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
        migrations: ['src/database/migrations/*{.ts,.js}'],
        synchronize: false,
    }
    : {
        type: 'sqlite',
        database: process.env.DB_SQLITE_PATH ?? 'database.sqlite',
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
        migrations: ['src/database/migrations/*{.ts,.js}'],
        synchronize: false,
    });
//# sourceMappingURL=ormconfig.js.map
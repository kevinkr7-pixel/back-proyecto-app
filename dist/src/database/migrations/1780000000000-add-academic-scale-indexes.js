"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddAcademicScaleIndexes1780000000000 = void 0;
const typeorm_1 = require("typeorm");
class AddAcademicScaleIndexes1780000000000 {
    async up(queryRunner) {
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({
            name: 'IDX_USERS_ROLE_ACTIVE_NAME',
            columnNames: ['roleId', 'is_active', 'first_name', 'last_name'],
        }));
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({
            name: 'IDX_USERS_INSTRUCTOR_ACTIVE_NAME',
            columnNames: ['instructorId', 'is_active', 'first_name', 'last_name'],
        }));
        await queryRunner.createIndex('student_programs', new typeorm_1.TableIndex({
            name: 'IDX_STUDENT_PROGRAMS_PROGRAM_STUDENT',
            columnNames: ['programId', 'studentId'],
        }));
        await queryRunner.createIndex('subjects', new typeorm_1.TableIndex({
            name: 'IDX_SUBJECTS_PROGRAM_ACTIVE_NAME',
            columnNames: ['programId', 'is_active', 'name'],
        }));
        await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
            name: 'IDX_GRADE_ENTRIES_INSTRUCTOR_STUDENT_SUBJECT',
            columnNames: ['instructorId', 'studentId', 'subjectId'],
        }));
        await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
            name: 'IDX_GRADE_ENTRIES_STUDENT_PROGRAM_SUBJECT',
            columnNames: ['studentId', 'programId', 'subjectId'],
        }));
        await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
            name: 'IDX_GRADE_ENTRIES_STUDENT_SUBJECT_CREATED_AT',
            columnNames: ['studentId', 'subjectId', 'created_at'],
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_STUDENT_SUBJECT_CREATED_AT');
        await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_STUDENT_PROGRAM_SUBJECT');
        await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_INSTRUCTOR_STUDENT_SUBJECT');
        await queryRunner.dropIndex('subjects', 'IDX_SUBJECTS_PROGRAM_ACTIVE_NAME');
        await queryRunner.dropIndex('student_programs', 'IDX_STUDENT_PROGRAMS_PROGRAM_STUDENT');
        await queryRunner.dropIndex('users', 'IDX_USERS_INSTRUCTOR_ACTIVE_NAME');
        await queryRunner.dropIndex('users', 'IDX_USERS_ROLE_ACTIVE_NAME');
    }
}
exports.AddAcademicScaleIndexes1780000000000 = AddAcademicScaleIndexes1780000000000;
//# sourceMappingURL=1780000000000-add-academic-scale-indexes.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddAcademicGradeEntries1770000000000 = void 0;
const typeorm_1 = require("typeorm");
class AddAcademicGradeEntries1770000000000 {
    async up(queryRunner) {
        const isMysql = queryRunner.connection.options.type === 'mysql';
        const dateType = isMysql ? 'timestamp' : 'datetime';
        const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'academic_grade_entries',
            columns: [
                {
                    name: 'id',
                    type: 'varchar',
                    length: '36',
                    isPrimary: true,
                },
                {
                    name: 'instructorId',
                    type: 'varchar',
                    length: '36',
                    isNullable: false,
                },
                {
                    name: 'studentId',
                    type: 'varchar',
                    length: '36',
                    isNullable: false,
                },
                {
                    name: 'programId',
                    type: 'varchar',
                    length: '36',
                    isNullable: false,
                },
                {
                    name: 'subjectId',
                    type: 'varchar',
                    length: '36',
                    isNullable: false,
                },
                {
                    name: 'title',
                    type: 'varchar',
                    length: '180',
                    isNullable: false,
                },
                {
                    name: 'percentage',
                    type: 'decimal',
                    precision: 5,
                    scale: 2,
                    isNullable: false,
                },
                {
                    name: 'score',
                    type: 'decimal',
                    precision: 5,
                    scale: 2,
                    isNullable: false,
                },
                {
                    name: 'observations',
                    type: 'text',
                    isNullable: true,
                },
                {
                    name: 'created_at',
                    type: dateType,
                    default: dateDefault,
                },
                {
                    name: 'updated_at',
                    type: dateType,
                    default: dateDefault,
                    onUpdate: isMysql ? 'CURRENT_TIMESTAMP' : undefined,
                },
            ],
        }), true);
        await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
            name: 'IDX_GRADE_ENTRIES_INSTRUCTOR_ID',
            columnNames: ['instructorId'],
        }));
        await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
            name: 'IDX_GRADE_ENTRIES_STUDENT_ID',
            columnNames: ['studentId'],
        }));
        await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
            name: 'IDX_GRADE_ENTRIES_SUBJECT_ID',
            columnNames: ['subjectId'],
        }));
        await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
            name: 'IDX_GRADE_ENTRIES_PROGRAM_ID',
            columnNames: ['programId'],
        }));
        await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
            name: 'IDX_GRADE_ENTRIES_STUDENT_SUBJECT',
            columnNames: ['studentId', 'subjectId'],
        }));
        await queryRunner.createForeignKey('academic_grade_entries', new typeorm_1.TableForeignKey({
            name: 'FK_GRADE_ENTRIES_INSTRUCTOR_ID',
            columnNames: ['instructorId'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
        }));
        await queryRunner.createForeignKey('academic_grade_entries', new typeorm_1.TableForeignKey({
            name: 'FK_GRADE_ENTRIES_STUDENT_ID',
            columnNames: ['studentId'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
        }));
        await queryRunner.createForeignKey('academic_grade_entries', new typeorm_1.TableForeignKey({
            name: 'FK_GRADE_ENTRIES_PROGRAM_ID',
            columnNames: ['programId'],
            referencedTableName: 'programs',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
        }));
        await queryRunner.createForeignKey('academic_grade_entries', new typeorm_1.TableForeignKey({
            name: 'FK_GRADE_ENTRIES_SUBJECT_ID',
            columnNames: ['subjectId'],
            referencedTableName: 'subjects',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropForeignKey('academic_grade_entries', 'FK_GRADE_ENTRIES_SUBJECT_ID');
        await queryRunner.dropForeignKey('academic_grade_entries', 'FK_GRADE_ENTRIES_PROGRAM_ID');
        await queryRunner.dropForeignKey('academic_grade_entries', 'FK_GRADE_ENTRIES_STUDENT_ID');
        await queryRunner.dropForeignKey('academic_grade_entries', 'FK_GRADE_ENTRIES_INSTRUCTOR_ID');
        await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_STUDENT_SUBJECT');
        await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_PROGRAM_ID');
        await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_SUBJECT_ID');
        await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_STUDENT_ID');
        await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_INSTRUCTOR_ID');
        await queryRunner.dropTable('academic_grade_entries');
    }
}
exports.AddAcademicGradeEntries1770000000000 = AddAcademicGradeEntries1770000000000;
//# sourceMappingURL=1770000000000-add-academic-grade-entries.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddActivityPercentageAndGradeLink1830000000000 = void 0;
const typeorm_1 = require("typeorm");
class AddActivityPercentageAndGradeLink1830000000000 {
    async up(queryRunner) {
        const hasActivityPercentage = await queryRunner.hasColumn('academic_activities', 'percentage');
        if (!hasActivityPercentage) {
            await queryRunner.addColumn('academic_activities', new typeorm_1.TableColumn({
                name: 'percentage',
                type: 'decimal',
                precision: 5,
                scale: 2,
                isNullable: true,
            }));
        }
        const hasGradeActivityId = await queryRunner.hasColumn('academic_grade_entries', 'activityId');
        if (!hasGradeActivityId) {
            await queryRunner.addColumn('academic_grade_entries', new typeorm_1.TableColumn({
                name: 'activityId',
                type: 'varchar',
                length: '36',
                isNullable: true,
            }));
        }
        let gradeEntriesTable = await queryRunner.getTable('academic_grade_entries');
        const hasActivityIdIndex = gradeEntriesTable?.indices.some((index) => index.name === 'IDX_GRADE_ENTRIES_ACTIVITY_ID') ?? false;
        if (!hasActivityIdIndex) {
            await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
                name: 'IDX_GRADE_ENTRIES_ACTIVITY_ID',
                columnNames: ['activityId'],
            }));
        }
        gradeEntriesTable = await queryRunner.getTable('academic_grade_entries');
        const hasActivityStudentUniqueIndex = gradeEntriesTable?.indices.some((index) => index.name === 'UQ_GRADE_ENTRIES_ACTIVITY_STUDENT') ?? false;
        if (!hasActivityStudentUniqueIndex) {
            await queryRunner.createIndex('academic_grade_entries', new typeorm_1.TableIndex({
                name: 'UQ_GRADE_ENTRIES_ACTIVITY_STUDENT',
                columnNames: ['activityId', 'studentId'],
                isUnique: true,
            }));
        }
        const table = await queryRunner.getTable('academic_grade_entries');
        const hasActivityForeignKey = table?.foreignKeys.some((foreignKey) => foreignKey.name === 'FK_GRADE_ENTRIES_ACTIVITY_ID') ?? false;
        if (!hasActivityForeignKey) {
            await queryRunner.createForeignKey('academic_grade_entries', new typeorm_1.TableForeignKey({
                name: 'FK_GRADE_ENTRIES_ACTIVITY_ID',
                columnNames: ['activityId'],
                referencedTableName: 'academic_activities',
                referencedColumnNames: ['id'],
                onDelete: 'SET NULL',
                onUpdate: 'CASCADE',
            }));
        }
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('academic_grade_entries');
        const activityForeignKey = table?.foreignKeys.find((foreignKey) => foreignKey.name === 'FK_GRADE_ENTRIES_ACTIVITY_ID');
        if (activityForeignKey) {
            await queryRunner.dropForeignKey('academic_grade_entries', 'FK_GRADE_ENTRIES_ACTIVITY_ID');
        }
        let gradeEntriesTable = await queryRunner.getTable('academic_grade_entries');
        const hasActivityStudentUniqueIndex = gradeEntriesTable?.indices.some((index) => index.name === 'UQ_GRADE_ENTRIES_ACTIVITY_STUDENT') ?? false;
        if (hasActivityStudentUniqueIndex) {
            await queryRunner.dropIndex('academic_grade_entries', 'UQ_GRADE_ENTRIES_ACTIVITY_STUDENT');
        }
        gradeEntriesTable = await queryRunner.getTable('academic_grade_entries');
        const hasActivityIdIndex = gradeEntriesTable?.indices.some((index) => index.name === 'IDX_GRADE_ENTRIES_ACTIVITY_ID') ?? false;
        if (hasActivityIdIndex) {
            await queryRunner.dropIndex('academic_grade_entries', 'IDX_GRADE_ENTRIES_ACTIVITY_ID');
        }
        const hasGradeActivityId = await queryRunner.hasColumn('academic_grade_entries', 'activityId');
        if (hasGradeActivityId) {
            await queryRunner.dropColumn('academic_grade_entries', 'activityId');
        }
        const hasActivityPercentage = await queryRunner.hasColumn('academic_activities', 'percentage');
        if (hasActivityPercentage) {
            await queryRunner.dropColumn('academic_activities', 'percentage');
        }
    }
}
exports.AddActivityPercentageAndGradeLink1830000000000 = AddActivityPercentageAndGradeLink1830000000000;
//# sourceMappingURL=1830000000000-add-activity-percentage-and-grade-link.js.map
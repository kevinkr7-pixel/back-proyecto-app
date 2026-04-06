"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkAcademicRecordsToUser1750000000000 = void 0;
const typeorm_1 = require("typeorm");
class LinkAcademicRecordsToUser1750000000000 {
    async up(queryRunner) {
        await queryRunner.addColumn('programs', new typeorm_1.TableColumn({
            name: 'createdByUserId',
            type: 'varchar',
            length: '36',
            isNullable: true,
        }));
        await queryRunner.createIndex('programs', new typeorm_1.TableIndex({
            name: 'IDX_PROGRAMS_CREATED_BY_USER_ID',
            columnNames: ['createdByUserId'],
        }));
        await queryRunner.createForeignKey('programs', new typeorm_1.TableForeignKey({
            name: 'FK_PROGRAMS_CREATED_BY_USER_ID',
            columnNames: ['createdByUserId'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
            onUpdate: 'CASCADE',
        }));
        await queryRunner.addColumn('subjects', new typeorm_1.TableColumn({
            name: 'createdByUserId',
            type: 'varchar',
            length: '36',
            isNullable: true,
        }));
        await queryRunner.createIndex('subjects', new typeorm_1.TableIndex({
            name: 'IDX_SUBJECTS_CREATED_BY_USER_ID',
            columnNames: ['createdByUserId'],
        }));
        await queryRunner.createForeignKey('subjects', new typeorm_1.TableForeignKey({
            name: 'FK_SUBJECTS_CREATED_BY_USER_ID',
            columnNames: ['createdByUserId'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
            onUpdate: 'CASCADE',
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropForeignKey('subjects', 'FK_SUBJECTS_CREATED_BY_USER_ID');
        await queryRunner.dropIndex('subjects', 'IDX_SUBJECTS_CREATED_BY_USER_ID');
        await queryRunner.dropColumn('subjects', 'createdByUserId');
        await queryRunner.dropForeignKey('programs', 'FK_PROGRAMS_CREATED_BY_USER_ID');
        await queryRunner.dropIndex('programs', 'IDX_PROGRAMS_CREATED_BY_USER_ID');
        await queryRunner.dropColumn('programs', 'createdByUserId');
    }
}
exports.LinkAcademicRecordsToUser1750000000000 = LinkAcademicRecordsToUser1750000000000;
//# sourceMappingURL=1750000000000-link-academic-records-to-user.js.map
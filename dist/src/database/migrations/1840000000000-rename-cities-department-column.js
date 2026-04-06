"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RenameCitiesDepartmentColumn1840000000000 = void 0;
const typeorm_1 = require("typeorm");
class RenameCitiesDepartmentColumn1840000000000 {
    async up(queryRunner) {
        const hasLegacyColumn = await queryRunner.hasColumn('cities', 'departmentId');
        const hasSnakeColumn = await queryRunner.hasColumn('cities', 'department_id');
        if (!hasLegacyColumn || hasSnakeColumn) {
            return;
        }
        const table = await queryRunner.getTable('cities');
        const foreignKey = table?.foreignKeys.find((item) => item.name === 'FK_CITIES_DEPARTMENT_ID');
        const index = table?.indices.find((item) => item.name === 'IDX_CITIES_DEPARTMENT_ID');
        if (foreignKey) {
            await queryRunner.dropForeignKey('cities', 'FK_CITIES_DEPARTMENT_ID');
        }
        if (index) {
            await queryRunner.dropIndex('cities', 'IDX_CITIES_DEPARTMENT_ID');
        }
        await queryRunner.changeColumn('cities', 'departmentId', new typeorm_1.TableColumn({
            name: 'department_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
        }));
        await queryRunner.createIndex('cities', new typeorm_1.TableIndex({
            name: 'IDX_CITIES_DEPARTMENT_ID',
            columnNames: ['department_id'],
        }));
        await queryRunner.createForeignKey('cities', new typeorm_1.TableForeignKey({
            name: 'FK_CITIES_DEPARTMENT_ID',
            columnNames: ['department_id'],
            referencedTableName: 'departments',
            referencedColumnNames: ['id'],
            onDelete: 'RESTRICT',
            onUpdate: 'CASCADE',
        }));
    }
    async down(queryRunner) {
        const hasSnakeColumn = await queryRunner.hasColumn('cities', 'department_id');
        const hasLegacyColumn = await queryRunner.hasColumn('cities', 'departmentId');
        if (!hasSnakeColumn || hasLegacyColumn) {
            return;
        }
        const table = await queryRunner.getTable('cities');
        const foreignKey = table?.foreignKeys.find((item) => item.name === 'FK_CITIES_DEPARTMENT_ID');
        const index = table?.indices.find((item) => item.name === 'IDX_CITIES_DEPARTMENT_ID');
        if (foreignKey) {
            await queryRunner.dropForeignKey('cities', 'FK_CITIES_DEPARTMENT_ID');
        }
        if (index) {
            await queryRunner.dropIndex('cities', 'IDX_CITIES_DEPARTMENT_ID');
        }
        await queryRunner.changeColumn('cities', 'department_id', new typeorm_1.TableColumn({
            name: 'departmentId',
            type: 'varchar',
            length: '36',
            isNullable: false,
        }));
        await queryRunner.createIndex('cities', new typeorm_1.TableIndex({
            name: 'IDX_CITIES_DEPARTMENT_ID',
            columnNames: ['departmentId'],
        }));
        await queryRunner.createForeignKey('cities', new typeorm_1.TableForeignKey({
            name: 'FK_CITIES_DEPARTMENT_ID',
            columnNames: ['departmentId'],
            referencedTableName: 'departments',
            referencedColumnNames: ['id'],
            onDelete: 'RESTRICT',
            onUpdate: 'CASCADE',
        }));
    }
}
exports.RenameCitiesDepartmentColumn1840000000000 = RenameCitiesDepartmentColumn1840000000000;
//# sourceMappingURL=1840000000000-rename-cities-department-column.js.map
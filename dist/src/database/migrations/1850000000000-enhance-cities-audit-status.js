"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhanceCitiesAuditStatus1850000000000 = void 0;
const typeorm_1 = require("typeorm");
class EnhanceCitiesAuditStatus1850000000000 {
    async up(queryRunner) {
        const isMysql = queryRunner.connection.options.type === 'mysql';
        const hasCreatedBy = await queryRunner.hasColumn('cities', 'created_by');
        if (!hasCreatedBy) {
            await queryRunner.addColumn('cities', new typeorm_1.TableColumn({
                name: 'created_by',
                type: 'varchar',
                length: '36',
                isNullable: true,
            }));
        }
        const hasUpdatedBy = await queryRunner.hasColumn('cities', 'updated_by');
        if (!hasUpdatedBy) {
            await queryRunner.addColumn('cities', new typeorm_1.TableColumn({
                name: 'updated_by',
                type: 'varchar',
                length: '36',
                isNullable: true,
            }));
        }
        const hasDeletedAt = await queryRunner.hasColumn('cities', 'deleted_at');
        if (!hasDeletedAt) {
            await queryRunner.addColumn('cities', new typeorm_1.TableColumn({
                name: 'deleted_at',
                type: 'datetime',
                isNullable: true,
            }));
        }
        const hasStatus = await queryRunner.hasColumn('cities', 'status');
        if (!hasStatus) {
            await queryRunner.addColumn('cities', new typeorm_1.TableColumn({
                name: 'status',
                type: isMysql ? 'tinyint' : 'boolean',
                default: isMysql ? '1' : 'true',
                isNullable: false,
            }));
        }
        const citiesTable = await queryRunner.getTable('cities');
        const hasStatusIndex = citiesTable?.indices.some((index) => index.name === 'IDX_CITIES_STATUS') ?? false;
        if (!hasStatusIndex) {
            await queryRunner.createIndex('cities', new typeorm_1.TableIndex({
                name: 'IDX_CITIES_STATUS',
                columnNames: ['status'],
            }));
        }
    }
    async down(queryRunner) {
        const citiesTable = await queryRunner.getTable('cities');
        const hasStatusIndex = citiesTable?.indices.some((index) => index.name === 'IDX_CITIES_STATUS') ?? false;
        if (hasStatusIndex) {
            await queryRunner.dropIndex('cities', 'IDX_CITIES_STATUS');
        }
        if (await queryRunner.hasColumn('cities', 'status')) {
            await queryRunner.dropColumn('cities', 'status');
        }
        if (await queryRunner.hasColumn('cities', 'deleted_at')) {
            await queryRunner.dropColumn('cities', 'deleted_at');
        }
        if (await queryRunner.hasColumn('cities', 'updated_by')) {
            await queryRunner.dropColumn('cities', 'updated_by');
        }
        if (await queryRunner.hasColumn('cities', 'created_by')) {
            await queryRunner.dropColumn('cities', 'created_by');
        }
    }
}
exports.EnhanceCitiesAuditStatus1850000000000 = EnhanceCitiesAuditStatus1850000000000;
//# sourceMappingURL=1850000000000-enhance-cities-audit-status.js.map
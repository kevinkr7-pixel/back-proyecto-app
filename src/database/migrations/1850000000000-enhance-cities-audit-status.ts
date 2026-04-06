import { MigrationInterface, QueryRunner, TableColumn, TableIndex } from 'typeorm';

export class EnhanceCitiesAuditStatus1850000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';

    const hasCreatedBy = await queryRunner.hasColumn('cities', 'created_by');
    if (!hasCreatedBy) {
      await queryRunner.addColumn(
        'cities',
        new TableColumn({
          name: 'created_by',
          type: 'varchar',
          length: '36',
          isNullable: true,
        }),
      );
    }

    const hasUpdatedBy = await queryRunner.hasColumn('cities', 'updated_by');
    if (!hasUpdatedBy) {
      await queryRunner.addColumn(
        'cities',
        new TableColumn({
          name: 'updated_by',
          type: 'varchar',
          length: '36',
          isNullable: true,
        }),
      );
    }

    const hasDeletedAt = await queryRunner.hasColumn('cities', 'deleted_at');
    if (!hasDeletedAt) {
      await queryRunner.addColumn(
        'cities',
        new TableColumn({
          name: 'deleted_at',
          type: 'datetime',
          isNullable: true,
        }),
      );
    }

    const hasStatus = await queryRunner.hasColumn('cities', 'status');
    if (!hasStatus) {
      await queryRunner.addColumn(
        'cities',
        new TableColumn({
          name: 'status',
          type: isMysql ? 'tinyint' : 'boolean',
          default: isMysql ? '1' : 'true',
          isNullable: false,
        }),
      );
    }

    const citiesTable = await queryRunner.getTable('cities');
    const hasStatusIndex =
      citiesTable?.indices.some((index) => index.name === 'IDX_CITIES_STATUS') ?? false;

    if (!hasStatusIndex) {
      await queryRunner.createIndex(
        'cities',
        new TableIndex({
          name: 'IDX_CITIES_STATUS',
          columnNames: ['status'],
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const citiesTable = await queryRunner.getTable('cities');
    const hasStatusIndex =
      citiesTable?.indices.some((index) => index.name === 'IDX_CITIES_STATUS') ?? false;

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

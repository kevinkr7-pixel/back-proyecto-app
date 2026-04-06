import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class LinkAcademicRecordsToUser1750000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'programs',
      new TableColumn({
        name: 'createdByUserId',
        type: 'varchar',
        length: '36',
        isNullable: true,
      }),
    );

    await queryRunner.createIndex(
      'programs',
      new TableIndex({
        name: 'IDX_PROGRAMS_CREATED_BY_USER_ID',
        columnNames: ['createdByUserId'],
      }),
    );

    await queryRunner.createForeignKey(
      'programs',
      new TableForeignKey({
        name: 'FK_PROGRAMS_CREATED_BY_USER_ID',
        columnNames: ['createdByUserId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.addColumn(
      'subjects',
      new TableColumn({
        name: 'createdByUserId',
        type: 'varchar',
        length: '36',
        isNullable: true,
      }),
    );

    await queryRunner.createIndex(
      'subjects',
      new TableIndex({
        name: 'IDX_SUBJECTS_CREATED_BY_USER_ID',
        columnNames: ['createdByUserId'],
      }),
    );

    await queryRunner.createForeignKey(
      'subjects',
      new TableForeignKey({
        name: 'FK_SUBJECTS_CREATED_BY_USER_ID',
        columnNames: ['createdByUserId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey(
      'subjects',
      'FK_SUBJECTS_CREATED_BY_USER_ID',
    );
    await queryRunner.dropIndex('subjects', 'IDX_SUBJECTS_CREATED_BY_USER_ID');
    await queryRunner.dropColumn('subjects', 'createdByUserId');

    await queryRunner.dropForeignKey(
      'programs',
      'FK_PROGRAMS_CREATED_BY_USER_ID',
    );
    await queryRunner.dropIndex('programs', 'IDX_PROGRAMS_CREATED_BY_USER_ID');
    await queryRunner.dropColumn('programs', 'createdByUserId');
  }
}

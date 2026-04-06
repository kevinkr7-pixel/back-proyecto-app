import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class AddInstructorAssignment1720000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'instructorId',
        type: 'varchar',
        length: '36',
        isNullable: true,
      }),
    );

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_USERS_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
      }),
    );

    await queryRunner.createForeignKey(
      'users',
      new TableForeignKey({
        name: 'FK_USERS_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('users', 'FK_USERS_INSTRUCTOR_ID');
    await queryRunner.dropIndex('users', 'IDX_USERS_INSTRUCTOR_ID');
    await queryRunner.dropColumn('users', 'instructorId');
  }
}

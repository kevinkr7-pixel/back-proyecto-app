import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddActivitySemester1940000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('academic_activities'))) {
      return;
    }

    if (!(await queryRunner.hasColumn('academic_activities', 'semester'))) {
      await queryRunner.addColumn(
        'academic_activities',
        new TableColumn({
          name: 'semester',
          type: 'int',
          isNullable: false,
          default: '1',
        }),
      );
    }

    await queryRunner.query(
      'UPDATE academic_activities SET semester = 1 WHERE semester IS NULL',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('academic_activities'))) {
      return;
    }

    if (await queryRunner.hasColumn('academic_activities', 'semester')) {
      await queryRunner.dropColumn('academic_activities', 'semester');
    }
  }
}

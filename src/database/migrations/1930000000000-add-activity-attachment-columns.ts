import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddActivityAttachmentColumns1930000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('academic_activities'))) {
      return;
    }

    const columnsToAdd: TableColumn[] = [];

    if (!(await queryRunner.hasColumn('academic_activities', 'attachment_url'))) {
      columnsToAdd.push(
        new TableColumn({
          name: 'attachment_url',
          type: 'text',
          isNullable: true,
        }),
      );
    }

    if (!(await queryRunner.hasColumn('academic_activities', 'attachment_name'))) {
      columnsToAdd.push(
        new TableColumn({
          name: 'attachment_name',
          type: 'varchar',
          length: '255',
          isNullable: true,
        }),
      );
    }

    if (!(await queryRunner.hasColumn('academic_activities', 'attachment_mime_type'))) {
      columnsToAdd.push(
        new TableColumn({
          name: 'attachment_mime_type',
          type: 'varchar',
          length: '160',
          isNullable: true,
        }),
      );
    }

    if (!(await queryRunner.hasColumn('academic_activities', 'attachment_size'))) {
      columnsToAdd.push(
        new TableColumn({
          name: 'attachment_size',
          type: 'int',
          isNullable: true,
        }),
      );
    }

    if (columnsToAdd.length > 0) {
      await queryRunner.addColumns('academic_activities', columnsToAdd);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('academic_activities'))) {
      return;
    }

    const columns = [
      'attachment_size',
      'attachment_mime_type',
      'attachment_name',
      'attachment_url',
    ];

    for (const columnName of columns) {
      if (await queryRunner.hasColumn('academic_activities', columnName)) {
        await queryRunner.dropColumn('academic_activities', columnName);
      }
    }
  }
}

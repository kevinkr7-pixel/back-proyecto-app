import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class AddInstructorSubjectAssignments1760000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';

    const dateType = isMysql ? 'timestamp' : 'datetime';
    const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";

    await queryRunner.createTable(
      new Table({
        name: 'instructor_subjects',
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
            name: 'subjectId',
            type: 'varchar',
            length: '36',
            isNullable: false,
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
      }),
      true,
    );

    await queryRunner.createIndex(
      'instructor_subjects',
      new TableIndex({
        name: 'IDX_INSTRUCTOR_SUBJECTS_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
      }),
    );

    await queryRunner.createIndex(
      'instructor_subjects',
      new TableIndex({
        name: 'IDX_INSTRUCTOR_SUBJECTS_SUBJECT_ID',
        columnNames: ['subjectId'],
      }),
    );

    await queryRunner.createIndex(
      'instructor_subjects',
      new TableIndex({
        name: 'UQ_INSTRUCTOR_SUBJECTS',
        columnNames: ['instructorId', 'subjectId'],
        isUnique: true,
      }),
    );

    await queryRunner.createForeignKey(
      'instructor_subjects',
      new TableForeignKey({
        name: 'FK_INSTRUCTOR_SUBJECTS_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'instructor_subjects',
      new TableForeignKey({
        name: 'FK_INSTRUCTOR_SUBJECTS_SUBJECT_ID',
        columnNames: ['subjectId'],
        referencedTableName: 'subjects',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey(
      'instructor_subjects',
      'FK_INSTRUCTOR_SUBJECTS_SUBJECT_ID',
    );
    await queryRunner.dropForeignKey(
      'instructor_subjects',
      'FK_INSTRUCTOR_SUBJECTS_INSTRUCTOR_ID',
    );
    await queryRunner.dropIndex(
      'instructor_subjects',
      'UQ_INSTRUCTOR_SUBJECTS',
    );
    await queryRunner.dropIndex(
      'instructor_subjects',
      'IDX_INSTRUCTOR_SUBJECTS_SUBJECT_ID',
    );
    await queryRunner.dropIndex(
      'instructor_subjects',
      'IDX_INSTRUCTOR_SUBJECTS_INSTRUCTOR_ID',
    );
    await queryRunner.dropTable('instructor_subjects');
  }
}

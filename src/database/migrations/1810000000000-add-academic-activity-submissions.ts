import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class AddAcademicActivitySubmissions1810000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';
    const dateType = isMysql ? 'timestamp' : 'datetime';
    const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";

    await queryRunner.createTable(
      new Table({
        name: 'academic_activity_submissions',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'activityId',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'studentId',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'instructorId',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'programId',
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
            name: 'status',
            type: 'varchar',
            length: '24',
            isNullable: false,
            default: "'submitted'",
          },
          {
            name: 'submission_text',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'attachment_url',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'attachment_name',
            type: 'varchar',
            length: '180',
            isNullable: true,
          },
          {
            name: 'submitted_at',
            type: 'datetime',
            isNullable: true,
          },
          {
            name: 'reviewed_at',
            type: 'datetime',
            isNullable: true,
          },
          {
            name: 'teacher_feedback',
            type: 'text',
            isNullable: true,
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
      'academic_activity_submissions',
      new TableIndex({
        name: 'UQ_ACTIVITY_SUBMISSIONS_ACTIVITY_STUDENT',
        columnNames: ['activityId', 'studentId'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'academic_activity_submissions',
      new TableIndex({
        name: 'IDX_ACTIVITY_SUBMISSIONS_ACTIVITY_ID',
        columnNames: ['activityId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_activity_submissions',
      new TableIndex({
        name: 'IDX_ACTIVITY_SUBMISSIONS_STUDENT_ID',
        columnNames: ['studentId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_activity_submissions',
      new TableIndex({
        name: 'IDX_ACTIVITY_SUBMISSIONS_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_activity_submissions',
      new TableIndex({
        name: 'IDX_ACTIVITY_SUBMISSIONS_PROGRAM_ID',
        columnNames: ['programId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_activity_submissions',
      new TableIndex({
        name: 'IDX_ACTIVITY_SUBMISSIONS_SUBJECT_ID',
        columnNames: ['subjectId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_activity_submissions',
      new TableIndex({
        name: 'IDX_ACTIVITY_SUBMISSIONS_SUBMITTED_AT',
        columnNames: ['submitted_at'],
      }),
    );

    await queryRunner.createForeignKey(
      'academic_activity_submissions',
      new TableForeignKey({
        name: 'FK_ACTIVITY_SUBMISSIONS_ACTIVITY_ID',
        columnNames: ['activityId'],
        referencedTableName: 'academic_activities',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_activity_submissions',
      new TableForeignKey({
        name: 'FK_ACTIVITY_SUBMISSIONS_STUDENT_ID',
        columnNames: ['studentId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_activity_submissions',
      new TableForeignKey({
        name: 'FK_ACTIVITY_SUBMISSIONS_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_activity_submissions',
      new TableForeignKey({
        name: 'FK_ACTIVITY_SUBMISSIONS_PROGRAM_ID',
        columnNames: ['programId'],
        referencedTableName: 'programs',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_activity_submissions',
      new TableForeignKey({
        name: 'FK_ACTIVITY_SUBMISSIONS_SUBJECT_ID',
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
      'academic_activity_submissions',
      'FK_ACTIVITY_SUBMISSIONS_SUBJECT_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_activity_submissions',
      'FK_ACTIVITY_SUBMISSIONS_PROGRAM_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_activity_submissions',
      'FK_ACTIVITY_SUBMISSIONS_INSTRUCTOR_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_activity_submissions',
      'FK_ACTIVITY_SUBMISSIONS_STUDENT_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_activity_submissions',
      'FK_ACTIVITY_SUBMISSIONS_ACTIVITY_ID',
    );

    await queryRunner.dropIndex(
      'academic_activity_submissions',
      'IDX_ACTIVITY_SUBMISSIONS_SUBMITTED_AT',
    );
    await queryRunner.dropIndex(
      'academic_activity_submissions',
      'IDX_ACTIVITY_SUBMISSIONS_SUBJECT_ID',
    );
    await queryRunner.dropIndex(
      'academic_activity_submissions',
      'IDX_ACTIVITY_SUBMISSIONS_PROGRAM_ID',
    );
    await queryRunner.dropIndex(
      'academic_activity_submissions',
      'IDX_ACTIVITY_SUBMISSIONS_INSTRUCTOR_ID',
    );
    await queryRunner.dropIndex(
      'academic_activity_submissions',
      'IDX_ACTIVITY_SUBMISSIONS_STUDENT_ID',
    );
    await queryRunner.dropIndex(
      'academic_activity_submissions',
      'IDX_ACTIVITY_SUBMISSIONS_ACTIVITY_ID',
    );
    await queryRunner.dropIndex(
      'academic_activity_submissions',
      'UQ_ACTIVITY_SUBMISSIONS_ACTIVITY_STUDENT',
    );
    await queryRunner.dropTable('academic_activity_submissions');
  }
}

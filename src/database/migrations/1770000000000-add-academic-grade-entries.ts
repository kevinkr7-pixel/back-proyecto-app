import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class AddAcademicGradeEntries1770000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';

    const dateType = isMysql ? 'timestamp' : 'datetime';
    const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";

    await queryRunner.createTable(
      new Table({
        name: 'academic_grade_entries',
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
            name: 'studentId',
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
            name: 'title',
            type: 'varchar',
            length: '180',
            isNullable: false,
          },
          {
            name: 'percentage',
            type: 'decimal',
            precision: 5,
            scale: 2,
            isNullable: false,
          },
          {
            name: 'score',
            type: 'decimal',
            precision: 5,
            scale: 2,
            isNullable: false,
          },
          {
            name: 'observations',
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
      'academic_grade_entries',
      new TableIndex({
        name: 'IDX_GRADE_ENTRIES_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_grade_entries',
      new TableIndex({
        name: 'IDX_GRADE_ENTRIES_STUDENT_ID',
        columnNames: ['studentId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_grade_entries',
      new TableIndex({
        name: 'IDX_GRADE_ENTRIES_SUBJECT_ID',
        columnNames: ['subjectId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_grade_entries',
      new TableIndex({
        name: 'IDX_GRADE_ENTRIES_PROGRAM_ID',
        columnNames: ['programId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_grade_entries',
      new TableIndex({
        name: 'IDX_GRADE_ENTRIES_STUDENT_SUBJECT',
        columnNames: ['studentId', 'subjectId'],
      }),
    );

    await queryRunner.createForeignKey(
      'academic_grade_entries',
      new TableForeignKey({
        name: 'FK_GRADE_ENTRIES_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_grade_entries',
      new TableForeignKey({
        name: 'FK_GRADE_ENTRIES_STUDENT_ID',
        columnNames: ['studentId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_grade_entries',
      new TableForeignKey({
        name: 'FK_GRADE_ENTRIES_PROGRAM_ID',
        columnNames: ['programId'],
        referencedTableName: 'programs',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_grade_entries',
      new TableForeignKey({
        name: 'FK_GRADE_ENTRIES_SUBJECT_ID',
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
      'academic_grade_entries',
      'FK_GRADE_ENTRIES_SUBJECT_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_grade_entries',
      'FK_GRADE_ENTRIES_PROGRAM_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_grade_entries',
      'FK_GRADE_ENTRIES_STUDENT_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_grade_entries',
      'FK_GRADE_ENTRIES_INSTRUCTOR_ID',
    );

    await queryRunner.dropIndex(
      'academic_grade_entries',
      'IDX_GRADE_ENTRIES_STUDENT_SUBJECT',
    );
    await queryRunner.dropIndex(
      'academic_grade_entries',
      'IDX_GRADE_ENTRIES_PROGRAM_ID',
    );
    await queryRunner.dropIndex(
      'academic_grade_entries',
      'IDX_GRADE_ENTRIES_SUBJECT_ID',
    );
    await queryRunner.dropIndex(
      'academic_grade_entries',
      'IDX_GRADE_ENTRIES_STUDENT_ID',
    );
    await queryRunner.dropIndex(
      'academic_grade_entries',
      'IDX_GRADE_ENTRIES_INSTRUCTOR_ID',
    );

    await queryRunner.dropTable('academic_grade_entries');
  }
}

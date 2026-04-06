import { MigrationInterface, QueryRunner, TableIndex } from 'typeorm';

export class AddAcademicScaleIndexes1780000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_USERS_ROLE_ACTIVE_NAME',
        columnNames: ['roleId', 'is_active', 'first_name', 'last_name'],
      }),
    );

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_USERS_INSTRUCTOR_ACTIVE_NAME',
        columnNames: ['instructorId', 'is_active', 'first_name', 'last_name'],
      }),
    );

    await queryRunner.createIndex(
      'student_programs',
      new TableIndex({
        name: 'IDX_STUDENT_PROGRAMS_PROGRAM_STUDENT',
        columnNames: ['programId', 'studentId'],
      }),
    );

    await queryRunner.createIndex(
      'subjects',
      new TableIndex({
        name: 'IDX_SUBJECTS_PROGRAM_ACTIVE_NAME',
        columnNames: ['programId', 'is_active', 'name'],
      }),
    );

    await queryRunner.createIndex(
      'academic_grade_entries',
      new TableIndex({
        name: 'IDX_GRADE_ENTRIES_INSTRUCTOR_STUDENT_SUBJECT',
        columnNames: ['instructorId', 'studentId', 'subjectId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_grade_entries',
      new TableIndex({
        name: 'IDX_GRADE_ENTRIES_STUDENT_PROGRAM_SUBJECT',
        columnNames: ['studentId', 'programId', 'subjectId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_grade_entries',
      new TableIndex({
        name: 'IDX_GRADE_ENTRIES_STUDENT_SUBJECT_CREATED_AT',
        columnNames: ['studentId', 'subjectId', 'created_at'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex(
      'academic_grade_entries',
      'IDX_GRADE_ENTRIES_STUDENT_SUBJECT_CREATED_AT',
    );
    await queryRunner.dropIndex(
      'academic_grade_entries',
      'IDX_GRADE_ENTRIES_STUDENT_PROGRAM_SUBJECT',
    );
    await queryRunner.dropIndex(
      'academic_grade_entries',
      'IDX_GRADE_ENTRIES_INSTRUCTOR_STUDENT_SUBJECT',
    );
    await queryRunner.dropIndex('subjects', 'IDX_SUBJECTS_PROGRAM_ACTIVE_NAME');
    await queryRunner.dropIndex(
      'student_programs',
      'IDX_STUDENT_PROGRAMS_PROGRAM_STUDENT',
    );
    await queryRunner.dropIndex('users', 'IDX_USERS_INSTRUCTOR_ACTIVE_NAME');
    await queryRunner.dropIndex('users', 'IDX_USERS_ROLE_ACTIVE_NAME');
  }
}

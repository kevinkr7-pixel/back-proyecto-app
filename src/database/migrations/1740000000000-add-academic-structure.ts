import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class AddAcademicStructure1740000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';

    const dateType = isMysql ? 'timestamp' : 'datetime';
    const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";
    const boolType = isMysql ? 'tinyint' : 'boolean';
    const boolDefault = isMysql ? '1' : '1';

    await queryRunner.createTable(
      new Table({
        name: 'programs',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '140',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'code',
            type: 'varchar',
            length: '60',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: boolType,
            default: boolDefault,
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

    await queryRunner.createTable(
      new Table({
        name: 'subjects',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'programId',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '140',
            isNullable: false,
          },
          {
            name: 'code',
            type: 'varchar',
            length: '60',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: boolType,
            default: boolDefault,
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
      'subjects',
      new TableIndex({
        name: 'IDX_SUBJECTS_PROGRAM_ID',
        columnNames: ['programId'],
      }),
    );

    await queryRunner.createIndex(
      'subjects',
      new TableIndex({
        name: 'UQ_SUBJECTS_PROGRAM_CODE',
        columnNames: ['programId', 'code'],
        isUnique: true,
      }),
    );

    await queryRunner.createForeignKey(
      'subjects',
      new TableForeignKey({
        name: 'FK_SUBJECTS_PROGRAM_ID',
        columnNames: ['programId'],
        referencedTableName: 'programs',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'instructor_programs',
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
            name: 'programId',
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
      'instructor_programs',
      new TableIndex({
        name: 'IDX_INSTRUCTOR_PROGRAMS_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
      }),
    );

    await queryRunner.createIndex(
      'instructor_programs',
      new TableIndex({
        name: 'IDX_INSTRUCTOR_PROGRAMS_PROGRAM_ID',
        columnNames: ['programId'],
      }),
    );

    await queryRunner.createIndex(
      'instructor_programs',
      new TableIndex({
        name: 'UQ_INSTRUCTOR_PROGRAMS',
        columnNames: ['instructorId', 'programId'],
        isUnique: true,
      }),
    );

    await queryRunner.createForeignKey(
      'instructor_programs',
      new TableForeignKey({
        name: 'FK_INSTRUCTOR_PROGRAMS_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'instructor_programs',
      new TableForeignKey({
        name: 'FK_INSTRUCTOR_PROGRAMS_PROGRAM_ID',
        columnNames: ['programId'],
        referencedTableName: 'programs',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'student_programs',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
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
      'student_programs',
      new TableIndex({
        name: 'IDX_STUDENT_PROGRAMS_STUDENT_ID',
        columnNames: ['studentId'],
      }),
    );

    await queryRunner.createIndex(
      'student_programs',
      new TableIndex({
        name: 'IDX_STUDENT_PROGRAMS_PROGRAM_ID',
        columnNames: ['programId'],
      }),
    );

    await queryRunner.createIndex(
      'student_programs',
      new TableIndex({
        name: 'UQ_STUDENT_PROGRAMS',
        columnNames: ['studentId', 'programId'],
        isUnique: true,
      }),
    );

    await queryRunner.createForeignKey(
      'student_programs',
      new TableForeignKey({
        name: 'FK_STUDENT_PROGRAMS_STUDENT_ID',
        columnNames: ['studentId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'student_programs',
      new TableForeignKey({
        name: 'FK_STUDENT_PROGRAMS_PROGRAM_ID',
        columnNames: ['programId'],
        referencedTableName: 'programs',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey(
      'student_programs',
      'FK_STUDENT_PROGRAMS_PROGRAM_ID',
    );
    await queryRunner.dropForeignKey(
      'student_programs',
      'FK_STUDENT_PROGRAMS_STUDENT_ID',
    );
    await queryRunner.dropIndex('student_programs', 'UQ_STUDENT_PROGRAMS');
    await queryRunner.dropIndex('student_programs', 'IDX_STUDENT_PROGRAMS_PROGRAM_ID');
    await queryRunner.dropIndex('student_programs', 'IDX_STUDENT_PROGRAMS_STUDENT_ID');
    await queryRunner.dropTable('student_programs');

    await queryRunner.dropForeignKey(
      'instructor_programs',
      'FK_INSTRUCTOR_PROGRAMS_PROGRAM_ID',
    );
    await queryRunner.dropForeignKey(
      'instructor_programs',
      'FK_INSTRUCTOR_PROGRAMS_INSTRUCTOR_ID',
    );
    await queryRunner.dropIndex('instructor_programs', 'UQ_INSTRUCTOR_PROGRAMS');
    await queryRunner.dropIndex(
      'instructor_programs',
      'IDX_INSTRUCTOR_PROGRAMS_PROGRAM_ID',
    );
    await queryRunner.dropIndex(
      'instructor_programs',
      'IDX_INSTRUCTOR_PROGRAMS_INSTRUCTOR_ID',
    );
    await queryRunner.dropTable('instructor_programs');

    await queryRunner.dropForeignKey('subjects', 'FK_SUBJECTS_PROGRAM_ID');
    await queryRunner.dropIndex('subjects', 'UQ_SUBJECTS_PROGRAM_CODE');
    await queryRunner.dropIndex('subjects', 'IDX_SUBJECTS_PROGRAM_ID');
    await queryRunner.dropTable('subjects');

    await queryRunner.dropTable('programs');
  }
}

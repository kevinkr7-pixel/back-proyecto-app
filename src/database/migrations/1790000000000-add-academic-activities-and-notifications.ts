import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class AddAcademicActivitiesAndNotifications1790000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';
    const dateType = isMysql ? 'timestamp' : 'datetime';
    const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";
    const boolType = isMysql ? 'tinyint' : 'boolean';
    const boolFalseDefault = '0';

    await queryRunner.createTable(
      new Table({
        name: 'academic_activities',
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
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'due_date',
            type: 'datetime',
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
      'academic_activities',
      new TableIndex({
        name: 'IDX_ACADEMIC_ACTIVITIES_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_activities',
      new TableIndex({
        name: 'IDX_ACADEMIC_ACTIVITIES_PROGRAM_ID',
        columnNames: ['programId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_activities',
      new TableIndex({
        name: 'IDX_ACADEMIC_ACTIVITIES_SUBJECT_ID',
        columnNames: ['subjectId'],
      }),
    );

    await queryRunner.createIndex(
      'academic_activities',
      new TableIndex({
        name: 'IDX_ACADEMIC_ACTIVITIES_PROGRAM_SUBJECT',
        columnNames: ['programId', 'subjectId'],
      }),
    );

    await queryRunner.createForeignKey(
      'academic_activities',
      new TableForeignKey({
        name: 'FK_ACADEMIC_ACTIVITIES_INSTRUCTOR_ID',
        columnNames: ['instructorId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_activities',
      new TableForeignKey({
        name: 'FK_ACADEMIC_ACTIVITIES_PROGRAM_ID',
        columnNames: ['programId'],
        referencedTableName: 'programs',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'academic_activities',
      new TableForeignKey({
        name: 'FK_ACADEMIC_ACTIVITIES_SUBJECT_ID',
        columnNames: ['subjectId'],
        referencedTableName: 'subjects',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'notifications',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'userId',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'type',
            type: 'varchar',
            length: '40',
            isNullable: false,
          },
          {
            name: 'title',
            type: 'varchar',
            length: '180',
            isNullable: false,
          },
          {
            name: 'message',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'metadata',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'is_read',
            type: boolType,
            default: boolFalseDefault,
            isNullable: false,
          },
          {
            name: 'read_at',
            type: 'datetime',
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
      'notifications',
      new TableIndex({
        name: 'IDX_NOTIFICATIONS_USER_ID',
        columnNames: ['userId'],
      }),
    );

    await queryRunner.createIndex(
      'notifications',
      new TableIndex({
        name: 'IDX_NOTIFICATIONS_USER_READ',
        columnNames: ['userId', 'is_read'],
      }),
    );

    await queryRunner.createIndex(
      'notifications',
      new TableIndex({
        name: 'IDX_NOTIFICATIONS_USER_CREATED_AT',
        columnNames: ['userId', 'created_at'],
      }),
    );

    await queryRunner.createForeignKey(
      'notifications',
      new TableForeignKey({
        name: 'FK_NOTIFICATIONS_USER_ID',
        columnNames: ['userId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('notifications', 'FK_NOTIFICATIONS_USER_ID');
    await queryRunner.dropIndex('notifications', 'IDX_NOTIFICATIONS_USER_CREATED_AT');
    await queryRunner.dropIndex('notifications', 'IDX_NOTIFICATIONS_USER_READ');
    await queryRunner.dropIndex('notifications', 'IDX_NOTIFICATIONS_USER_ID');
    await queryRunner.dropTable('notifications');

    await queryRunner.dropForeignKey(
      'academic_activities',
      'FK_ACADEMIC_ACTIVITIES_SUBJECT_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_activities',
      'FK_ACADEMIC_ACTIVITIES_PROGRAM_ID',
    );
    await queryRunner.dropForeignKey(
      'academic_activities',
      'FK_ACADEMIC_ACTIVITIES_INSTRUCTOR_ID',
    );
    await queryRunner.dropIndex(
      'academic_activities',
      'IDX_ACADEMIC_ACTIVITIES_PROGRAM_SUBJECT',
    );
    await queryRunner.dropIndex(
      'academic_activities',
      'IDX_ACADEMIC_ACTIVITIES_SUBJECT_ID',
    );
    await queryRunner.dropIndex(
      'academic_activities',
      'IDX_ACADEMIC_ACTIVITIES_PROGRAM_ID',
    );
    await queryRunner.dropIndex(
      'academic_activities',
      'IDX_ACADEMIC_ACTIVITIES_INSTRUCTOR_ID',
    );
    await queryRunner.dropTable('academic_activities');
  }
}

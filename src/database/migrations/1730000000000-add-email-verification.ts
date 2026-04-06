import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableIndex,
} from 'typeorm';

export class AddEmailVerification1730000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';

    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'email_verified',
        type: isMysql ? 'tinyint' : 'boolean',
        default: isMysql ? '0' : '0',
        isNullable: false,
      }),
    );

    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'email_confirmation_token',
        type: 'varchar',
        length: '128',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'email_confirmation_sent_at',
        type: isMysql ? 'timestamp' : 'datetime',
        isNullable: true,
      }),
    );

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_USERS_EMAIL_CONFIRMATION_TOKEN',
        columnNames: ['email_confirmation_token'],
        isUnique: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('users', 'IDX_USERS_EMAIL_CONFIRMATION_TOKEN');
    await queryRunner.dropColumn('users', 'email_confirmation_sent_at');
    await queryRunner.dropColumn('users', 'email_confirmation_token');
    await queryRunner.dropColumn('users', 'email_verified');
  }
}

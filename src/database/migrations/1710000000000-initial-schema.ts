import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class InitialSchema1710000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';

    const dateType = isMysql ? 'timestamp' : 'datetime';
    const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";

    await queryRunner.createTable(
      new Table({
        name: 'roles',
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
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'email',
            type: 'varchar',
            length: '120',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'password',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'first_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'last_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'is_active',
            type: isMysql ? 'tinyint' : 'boolean',
            default: isMysql ? '1' : '1',
            isNullable: false,
          },
          {
            name: 'roleId',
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
      'users',
      new TableIndex({
        name: 'IDX_USERS_ROLE_ID',
        columnNames: ['roleId'],
      }),
    );

    await queryRunner.createForeignKey(
      'users',
      new TableForeignKey({
        name: 'FK_USERS_ROLE_ID',
        columnNames: ['roleId'],
        referencedTableName: 'roles',
        referencedColumnNames: ['id'],
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      }),
    );

    await queryRunner.manager.insert('roles', [
      {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'administrador',
        description: 'Administra toda la plataforma',
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        name: 'instructor',
        description: 'Gestiona cursos y estudiantes asignados',
      },
      {
        id: '33333333-3333-3333-3333-333333333333',
        name: 'estudiante',
        description: 'Accede a cursos y actividades',
      },
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('users', 'FK_USERS_ROLE_ID');
    await queryRunner.dropIndex('users', 'IDX_USERS_ROLE_ID');
    await queryRunner.dropTable('users');
    await queryRunner.dropTable('roles');
  }
}

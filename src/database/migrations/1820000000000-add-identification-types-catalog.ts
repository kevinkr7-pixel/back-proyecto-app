import { randomUUID } from 'crypto';

import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

interface IdentificationTypeSeed {
  code: string;
  name: string;
  description: string;
}

const IDENTIFICATION_TYPES: IdentificationTypeSeed[] = [
  {
    code: 'CC',
    name: 'Cedula de ciudadania',
    description: 'Documento de identidad para ciudadanos colombianos mayores de edad.',
  },
  {
    code: 'TI',
    name: 'Tarjeta de identidad',
    description:
      'Documento de identidad para menores de edad en territorio colombiano.',
  },
  {
    code: 'RC',
    name: 'Registro civil',
    description: 'Documento base de identificacion civil.',
  },
  {
    code: 'CE',
    name: 'Cedula de extranjeria',
    description: 'Documento de identificacion para extranjeros residentes en Colombia.',
  },
  {
    code: 'PAS',
    name: 'Pasaporte',
    description: 'Documento de viaje e identificacion internacional.',
  },
  {
    code: 'PPT',
    name: 'Permiso por proteccion temporal',
    description: 'Permiso de permanencia temporal reconocido por autoridad migratoria.',
  },
  {
    code: 'NIT',
    name: 'Numero de identificacion tributaria',
    description: 'Identificacion tributaria para personas juridicas o naturales.',
  },
  {
    code: 'PEP',
    name: 'Permiso especial de permanencia',
    description: 'Permiso especial expedido para poblacion migrante.',
  },
];

export class AddIdentificationTypesCatalog1820000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';
    const dateType = isMysql ? 'timestamp' : 'datetime';
    const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";

    await queryRunner.createTable(
      new Table({
        name: 'identification_types',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'code',
            type: 'varchar',
            length: '20',
            isNullable: false,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '120',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: 'boolean',
            isNullable: false,
            default: '1',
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
      'identification_types',
      new TableIndex({
        name: 'UQ_IDENTIFICATION_TYPES_CODE',
        columnNames: ['code'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'identification_types',
      new TableIndex({
        name: 'IDX_IDENTIFICATION_TYPES_NAME',
        columnNames: ['name'],
      }),
    );

    await queryRunner.createIndex(
      'identification_types',
      new TableIndex({
        name: 'IDX_IDENTIFICATION_TYPES_IS_ACTIVE',
        columnNames: ['is_active'],
      }),
    );

    const rows = IDENTIFICATION_TYPES.map((item) => ({
      id: randomUUID(),
      code: item.code,
      name: item.name,
      description: item.description,
      is_active: true,
    }));

    await queryRunner.manager.insert('identification_types', rows);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex(
      'identification_types',
      'IDX_IDENTIFICATION_TYPES_IS_ACTIVE',
    );
    await queryRunner.dropIndex(
      'identification_types',
      'IDX_IDENTIFICATION_TYPES_NAME',
    );
    await queryRunner.dropIndex('identification_types', 'UQ_IDENTIFICATION_TYPES_CODE');
    await queryRunner.dropTable('identification_types');
  }
}

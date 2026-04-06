import { randomUUID } from 'crypto';

import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableColumn,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

interface DepartmentSeed {
  code: string;
  name: string;
}

interface CitySeed {
  code: string;
  name: string;
  departmentCode: string;
}

const DEPARTMENTS: DepartmentSeed[] = [
  { code: '05', name: 'Antioquia' },
  { code: '08', name: 'Atlantico' },
  { code: '11', name: 'Bogota D.C.' },
  { code: '13', name: 'Bolivar' },
  { code: '15', name: 'Boyaca' },
  { code: '17', name: 'Caldas' },
  { code: '18', name: 'Caqueta' },
  { code: '19', name: 'Cauca' },
  { code: '20', name: 'Cesar' },
  { code: '23', name: 'Cordoba' },
  { code: '25', name: 'Cundinamarca' },
  { code: '27', name: 'Choco' },
  { code: '41', name: 'Huila' },
  { code: '44', name: 'La Guajira' },
  { code: '47', name: 'Magdalena' },
  { code: '50', name: 'Meta' },
  { code: '52', name: 'Narino' },
  { code: '54', name: 'Norte de Santander' },
  { code: '63', name: 'Quindio' },
  { code: '66', name: 'Risaralda' },
  { code: '68', name: 'Santander' },
  { code: '70', name: 'Sucre' },
  { code: '73', name: 'Tolima' },
  { code: '76', name: 'Valle del Cauca' },
  { code: '81', name: 'Arauca' },
  { code: '85', name: 'Casanare' },
  { code: '86', name: 'Putumayo' },
  {
    code: '88',
    name: 'Archipielago de San Andres Providencia y Santa Catalina',
  },
  { code: '91', name: 'Amazonas' },
  { code: '94', name: 'Guainia' },
  { code: '95', name: 'Guaviare' },
  { code: '97', name: 'Vaupes' },
  { code: '99', name: 'Vichada' },
];

const CITIES: CitySeed[] = [
  { code: '05001', name: 'Medellin', departmentCode: '05' },
  { code: '05088', name: 'Bello', departmentCode: '05' },
  { code: '05266', name: 'Envigado', departmentCode: '05' },
  { code: '05360', name: 'Itagui', departmentCode: '05' },
  { code: '05615', name: 'Rionegro', departmentCode: '05' },
  { code: '08001', name: 'Barranquilla', departmentCode: '08' },
  { code: '08433', name: 'Malambo', departmentCode: '08' },
  { code: '08758', name: 'Soledad', departmentCode: '08' },
  { code: '11001', name: 'Bogota D.C.', departmentCode: '11' },
  { code: '13001', name: 'Cartagena de Indias', departmentCode: '13' },
  { code: '13430', name: 'Magangue', departmentCode: '13' },
  { code: '13836', name: 'Turbaco', departmentCode: '13' },
  { code: '15001', name: 'Tunja', departmentCode: '15' },
  { code: '15238', name: 'Duitama', departmentCode: '15' },
  { code: '15759', name: 'Sogamoso', departmentCode: '15' },
  { code: '17001', name: 'Manizales', departmentCode: '17' },
  { code: '17174', name: 'Chinchina', departmentCode: '17' },
  { code: '17380', name: 'La Dorada', departmentCode: '17' },
  { code: '18001', name: 'Florencia', departmentCode: '18' },
  { code: '19001', name: 'Popayan', departmentCode: '19' },
  { code: '19698', name: 'Santander de Quilichao', departmentCode: '19' },
  { code: '20001', name: 'Valledupar', departmentCode: '20' },
  { code: '20011', name: 'Aguachica', departmentCode: '20' },
  { code: '23001', name: 'Monteria', departmentCode: '23' },
  { code: '23162', name: 'Cerete', departmentCode: '23' },
  { code: '25754', name: 'Soacha', departmentCode: '25' },
  { code: '25175', name: 'Chia', departmentCode: '25' },
  { code: '25269', name: 'Facatativa', departmentCode: '25' },
  { code: '25899', name: 'Zipaquira', departmentCode: '25' },
  { code: '27001', name: 'Quibdo', departmentCode: '27' },
  { code: '41001', name: 'Neiva', departmentCode: '41' },
  { code: '41551', name: 'Pitalito', departmentCode: '41' },
  { code: '44001', name: 'Riohacha', departmentCode: '44' },
  { code: '44430', name: 'Maicao', departmentCode: '44' },
  { code: '47001', name: 'Santa Marta', departmentCode: '47' },
  { code: '47189', name: 'Cienaga', departmentCode: '47' },
  { code: '50001', name: 'Villavicencio', departmentCode: '50' },
  { code: '50006', name: 'Acacias', departmentCode: '50' },
  { code: '52001', name: 'Pasto', departmentCode: '52' },
  { code: '52835', name: 'Tumaco', departmentCode: '52' },
  { code: '54001', name: 'Cucuta', departmentCode: '54' },
  { code: '54498', name: 'Ocana', departmentCode: '54' },
  { code: '63001', name: 'Armenia', departmentCode: '63' },
  { code: '63130', name: 'Calarca', departmentCode: '63' },
  { code: '66001', name: 'Pereira', departmentCode: '66' },
  { code: '66170', name: 'Dosquebradas', departmentCode: '66' },
  { code: '68001', name: 'Bucaramanga', departmentCode: '68' },
  { code: '68276', name: 'Floridablanca', departmentCode: '68' },
  { code: '68307', name: 'Giron', departmentCode: '68' },
  { code: '68547', name: 'Piedecuesta', departmentCode: '68' },
  { code: '70001', name: 'Sincelejo', departmentCode: '70' },
  { code: '70215', name: 'Corozal', departmentCode: '70' },
  { code: '73001', name: 'Ibague', departmentCode: '73' },
  { code: '73268', name: 'Espinal', departmentCode: '73' },
  { code: '76001', name: 'Cali', departmentCode: '76' },
  { code: '76109', name: 'Buenaventura', departmentCode: '76' },
  { code: '76364', name: 'Jamundi', departmentCode: '76' },
  { code: '76520', name: 'Palmira', departmentCode: '76' },
  { code: '76834', name: 'Tulua', departmentCode: '76' },
  { code: '81001', name: 'Arauca', departmentCode: '81' },
  { code: '81065', name: 'Arauquita', departmentCode: '81' },
  { code: '85001', name: 'Yopal', departmentCode: '85' },
  { code: '85010', name: 'Aguazul', departmentCode: '85' },
  { code: '86001', name: 'Mocoa', departmentCode: '86' },
  { code: '86568', name: 'Puerto Asis', departmentCode: '86' },
  { code: '88001', name: 'San Andres', departmentCode: '88' },
  { code: '91001', name: 'Leticia', departmentCode: '91' },
  { code: '91540', name: 'Puerto Narino', departmentCode: '91' },
  { code: '94001', name: 'Inirida', departmentCode: '94' },
  { code: '95001', name: 'San Jose del Guaviare', departmentCode: '95' },
  { code: '97001', name: 'Mitu', departmentCode: '97' },
  { code: '99001', name: 'Puerto Carreno', departmentCode: '99' },
];

export class AddUserProfileAndLocations1800000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const isMysql = queryRunner.connection.options.type === 'mysql';

    const dateType = 'datetime';
    const dateDefault = isMysql ? 'CURRENT_TIMESTAMP' : "datetime('now')";
    const birthDateType = isMysql ? 'date' : 'datetime';

    await queryRunner.createTable(
      new Table({
        name: 'departments',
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
            isUnique: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '120',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: dateDefault,
          },
          {
            name: 'updated_at',
            type: 'datetime',
            default: dateDefault,
            onUpdate: isMysql ? 'CURRENT_TIMESTAMP' : undefined,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'departments',
      new TableIndex({
        name: 'IDX_DEPARTMENTS_NAME',
        columnNames: ['name'],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'cities',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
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
          {
            name: 'created_by',
            type: 'varchar',
            length: '36',
            isNullable: true,
          },
          {
            name: 'updated_by',
            type: 'varchar',
            length: '36',
            isNullable: true,
          },
          {
            name: 'deleted_at',
            type: 'datetime',
            isNullable: true,
          },
          {
            name: 'status',
            type: isMysql ? 'tinyint' : 'boolean',
            default: isMysql ? '1' : 'true',
            isNullable: false,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '120',
            isNullable: false,
          },
          {
            name: 'code',
            type: 'varchar',
            length: '20',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'department_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'cities',
      new TableIndex({
        name: 'IDX_CITIES_DEPARTMENT_ID',
        columnNames: ['department_id'],
      }),
    );

    await queryRunner.createIndex(
      'cities',
      new TableIndex({
        name: 'IDX_CITIES_NAME',
        columnNames: ['name'],
      }),
    );

    await queryRunner.createForeignKey(
      'cities',
      new TableForeignKey({
        name: 'FK_CITIES_DEPARTMENT_ID',
        columnNames: ['department_id'],
        referencedTableName: 'departments',
        referencedColumnNames: ['id'],
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      }),
    );

    const departmentsToInsert = DEPARTMENTS.map((department) => ({
      id: randomUUID(),
      code: department.code,
      name: department.name,
    }));

    await queryRunner.manager.insert('departments', departmentsToInsert);

    const departmentIdByCode = new Map(
      departmentsToInsert.map((department) => [department.code, department.id]),
    );

    const citiesToInsert = CITIES.map((city) => {
      const departmentId = departmentIdByCode.get(city.departmentCode);

      if (!departmentId) {
        throw new Error(`No se encontro departamento para la ciudad ${city.name}`);
      }

      return {
        id: randomUUID(),
        code: city.code,
        name: city.name,
        department_id: departmentId,
      };
    });

    await queryRunner.manager.insert('cities', citiesToInsert);

    await queryRunner.addColumns('users', [
      new TableColumn({
        name: 'document_type',
        type: 'varchar',
        length: '30',
        isNullable: true,
      }),
      new TableColumn({
        name: 'document_number',
        type: 'varchar',
        length: '40',
        isNullable: true,
      }),
      new TableColumn({
        name: 'birth_date',
        type: birthDateType,
        isNullable: true,
      }),
      new TableColumn({
        name: 'gender',
        type: 'varchar',
        length: '30',
        isNullable: true,
      }),
      new TableColumn({
        name: 'nationality',
        type: 'varchar',
        length: '80',
        isNullable: true,
      }),
      new TableColumn({
        name: 'marital_status',
        type: 'varchar',
        length: '30',
        isNullable: true,
      }),
      new TableColumn({
        name: 'residence_address',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
      new TableColumn({
        name: 'country',
        type: 'varchar',
        length: '80',
        isNullable: true,
      }),
      new TableColumn({
        name: 'phone_number',
        type: 'varchar',
        length: '30',
        isNullable: true,
      }),
      new TableColumn({
        name: 'occupation',
        type: 'varchar',
        length: '120',
        isNullable: true,
      }),
      new TableColumn({
        name: 'blood_type',
        type: 'varchar',
        length: '10',
        isNullable: true,
      }),
      new TableColumn({
        name: 'departmentId',
        type: 'varchar',
        length: '36',
        isNullable: true,
      }),
      new TableColumn({
        name: 'cityId',
        type: 'varchar',
        length: '36',
        isNullable: true,
      }),
    ]);

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_USERS_DOCUMENT_NUMBER',
        columnNames: ['document_number'],
      }),
    );

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_USERS_DEPARTMENT_ID',
        columnNames: ['departmentId'],
      }),
    );

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_USERS_CITY_ID',
        columnNames: ['cityId'],
      }),
    );

    await queryRunner.createForeignKeys('users', [
      new TableForeignKey({
        name: 'FK_USERS_DEPARTMENT_ID',
        columnNames: ['departmentId'],
        referencedTableName: 'departments',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      }),
      new TableForeignKey({
        name: 'FK_USERS_CITY_ID',
        columnNames: ['cityId'],
        referencedTableName: 'cities',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('users', 'FK_USERS_CITY_ID');
    await queryRunner.dropForeignKey('users', 'FK_USERS_DEPARTMENT_ID');

    await queryRunner.dropIndex('users', 'IDX_USERS_CITY_ID');
    await queryRunner.dropIndex('users', 'IDX_USERS_DEPARTMENT_ID');
    await queryRunner.dropIndex('users', 'IDX_USERS_DOCUMENT_NUMBER');

    await queryRunner.dropColumns('users', [
      'cityId',
      'departmentId',
      'blood_type',
      'occupation',
      'phone_number',
      'country',
      'residence_address',
      'marital_status',
      'nationality',
      'gender',
      'birth_date',
      'document_number',
      'document_type',
    ]);

    await queryRunner.dropForeignKey('cities', 'FK_CITIES_DEPARTMENT_ID');
    await queryRunner.dropIndex('cities', 'IDX_CITIES_NAME');
    await queryRunner.dropIndex('cities', 'IDX_CITIES_DEPARTMENT_ID');
    await queryRunner.dropTable('cities');

    await queryRunner.dropIndex('departments', 'IDX_DEPARTMENTS_NAME');
    await queryRunner.dropTable('departments');
  }
}

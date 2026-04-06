import { randomUUID } from 'crypto';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

import { MigrationInterface, QueryRunner } from 'typeorm';

interface DepartmentRow {
  id: string;
  code: string;
}

interface MunicipioSeed {
  municipioCode: string;
  name: string;
  departmentCode: string;
}

function normalizeCode(value: string): string {
  const normalized = value.trim().replace(/^0+/, '');
  return normalized.length > 0 ? normalized : '0';
}

function parseMunicipiosSql(sqlContent: string): MunicipioSeed[] {
  const seeds: MunicipioSeed[] = [];
  const rowPattern = /\(\s*(\d+)\s*,\s*'((?:[^'\\]|\\.)*)'\s*,\s*(\d+)\s*\)/g;

  let match: RegExpExecArray | null;
  while ((match = rowPattern.exec(sqlContent)) !== null) {
    const municipioCode = match[1].padStart(5, '0');
    const rawName = match[2];
    const departmentCode = match[3].padStart(2, '0');
    const name = rawName.replace(/\\'/g, "'");

    seeds.push({
      municipioCode,
      name,
      departmentCode,
    });
  }

  return seeds;
}

function findSeedPath(): string | null {
  const candidatePaths = [
    join(process.cwd(), 'src/database/seeds/municipios-dane.sql'),
    join(process.cwd(), 'dist/database/seeds/municipios-dane.sql'),
    join(__dirname, '../seeds/municipios-dane.sql'),
  ];

  for (const path of candidatePaths) {
    if (existsSync(path)) {
      return path;
    }
  }

  return null;
}

export class ImportMunicipiosDaneCities1920000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    if (queryRunner.connection.options.type !== 'mysql') {
      return;
    }

    if (!(await queryRunner.hasTable('cities')) || !(await queryRunner.hasTable('departments'))) {
      return;
    }

    const seedPath = findSeedPath();
    if (!seedPath) {
      return;
    }

    const seedContent = readFileSync(seedPath, 'utf8');
    const seeds = parseMunicipiosSql(seedContent);

    if (seeds.length === 0) {
      return;
    }

    const departments = (await queryRunner.query(
      'SELECT `id`, `code` FROM `departments`',
    )) as DepartmentRow[];

    const departmentIdByCode = new Map<string, string>();
    for (const department of departments) {
      departmentIdByCode.set(normalizeCode(department.code), department.id);
    }

    const hasStatusColumn = await queryRunner.hasColumn('cities', 'status');
    const hasDeletedAtColumn = await queryRunner.hasColumn('cities', 'deleted_at');
    const hasCreatedByColumn = await queryRunner.hasColumn('cities', 'created_by');
    const hasUpdatedByColumn = await queryRunner.hasColumn('cities', 'updated_by');

    const createdAtColumnMetadata = (await queryRunner.query(
      `
      SELECT DATA_TYPE AS data_type
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'cities'
        AND COLUMN_NAME = 'created_at'
      LIMIT 1
      `,
    )) as Array<{ data_type?: string }>;

    const usesStringDates =
      createdAtColumnMetadata[0]?.data_type?.toLowerCase() === 'varchar';
    const createdAtValue = usesStringDates ? '14-09-2023 12:11:20' : '2023-09-14 12:11:20';
    const updatedAtValue = usesStringDates ? '14-09-2023 12:11:20' : '2023-09-14 12:11:20';

    for (const seed of seeds) {
      const departmentId = departmentIdByCode.get(normalizeCode(seed.departmentCode));
      if (!departmentId) {
        continue;
      }

      const columns = ['id', 'created_at', 'updated_at', 'name', 'code', 'department_id'];
      const values: Array<string | number | null> = [
        randomUUID(),
        createdAtValue,
        updatedAtValue,
        seed.name,
        seed.municipioCode,
        departmentId,
      ];

      if (hasCreatedByColumn) {
        columns.push('created_by');
        values.push(null);
      }

      if (hasUpdatedByColumn) {
        columns.push('updated_by');
        values.push(null);
      }

      if (hasDeletedAtColumn) {
        columns.push('deleted_at');
        values.push(null);
      }

      if (hasStatusColumn) {
        columns.push('status');
        values.push(1);
      }

      const placeholders = columns.map(() => '?').join(', ');
      const sql = `
        INSERT INTO \`cities\` (${columns.map((column) => `\`${column}\``).join(', ')})
        VALUES (${placeholders})
        ON DUPLICATE KEY UPDATE
          \`name\` = VALUES(\`name\`),
          \`department_id\` = VALUES(\`department_id\`),
          \`updated_at\` = VALUES(\`updated_at\`)
          ${hasDeletedAtColumn ? ', `deleted_at` = NULL' : ''}
          ${hasStatusColumn ? ', `status` = 1' : ''}
      `;

      await queryRunner.query(sql, values);
    }
  }

  public async down(): Promise<void> {
    // No-op. This migration imports/normalizes DANE municipalities catalog.
  }
}

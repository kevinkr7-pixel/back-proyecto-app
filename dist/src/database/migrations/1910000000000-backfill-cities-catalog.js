"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackfillCitiesCatalog1910000000000 = void 0;
const crypto_1 = require("crypto");
const CITIES = [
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
    { code: '25175', name: 'Chia', departmentCode: '25' },
    { code: '25269', name: 'Facatativa', departmentCode: '25' },
    { code: '25754', name: 'Soacha', departmentCode: '25' },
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
    { code: '70717', name: 'San Pedro', departmentCode: '70' },
    { code: '70742', name: 'San Luis de Since', departmentCode: '70' },
    { code: '70820', name: 'Sampues', departmentCode: '70' },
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
function normalizeCode(value) {
    const normalized = value.trim().replace(/^0+/, '');
    return normalized.length > 0 ? normalized : '0';
}
class BackfillCitiesCatalog1910000000000 {
    async up(queryRunner) {
        if (queryRunner.connection.options.type !== 'mysql') {
            return;
        }
        if (!(await queryRunner.hasTable('cities')) || !(await queryRunner.hasTable('departments'))) {
            return;
        }
        const departments = (await queryRunner.query('SELECT `id`, `code` FROM `departments`'));
        if (departments.length === 0) {
            return;
        }
        const hasStatusColumn = await queryRunner.hasColumn('cities', 'status');
        const hasDeletedAtColumn = await queryRunner.hasColumn('cities', 'deleted_at');
        const hasCreatedByColumn = await queryRunner.hasColumn('cities', 'created_by');
        const hasUpdatedByColumn = await queryRunner.hasColumn('cities', 'updated_by');
        const createdAtColumnMetadata = (await queryRunner.query(`
      SELECT DATA_TYPE AS data_type
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'cities'
        AND COLUMN_NAME = 'created_at'
      LIMIT 1
      `));
        const usesStringDates = createdAtColumnMetadata[0]?.data_type?.toLowerCase() === 'varchar';
        const dateValue = usesStringDates ? '14-09-2023 12:11:20' : '2023-09-14 12:11:20';
        const departmentIdByCode = new Map();
        for (const department of departments) {
            departmentIdByCode.set(normalizeCode(department.code), department.id);
        }
        const existingRows = (await queryRunner.query('SELECT `code` FROM `cities`'));
        const existingCodes = new Set(existingRows.map((row) => row.code));
        for (const seed of CITIES) {
            if (existingCodes.has(seed.code)) {
                continue;
            }
            const departmentId = departmentIdByCode.get(normalizeCode(seed.departmentCode));
            if (!departmentId) {
                continue;
            }
            const columns = ['id', 'created_at', 'updated_at', 'name', 'code', 'department_id'];
            const values = [
                (0, crypto_1.randomUUID)(),
                dateValue,
                dateValue,
                seed.name,
                seed.code,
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
            const sql = `INSERT INTO \`cities\` (${columns.map((column) => `\`${column}\``).join(', ')}) VALUES (${placeholders})`;
            await queryRunner.query(sql, values);
        }
    }
    async down() {
    }
}
exports.BackfillCitiesCatalog1910000000000 = BackfillCitiesCatalog1910000000000;
//# sourceMappingURL=1910000000000-backfill-cities-catalog.js.map
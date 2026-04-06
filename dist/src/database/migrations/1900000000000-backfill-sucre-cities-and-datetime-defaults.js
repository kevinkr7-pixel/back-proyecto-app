"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackfillSucreCitiesAndDatetimeDefaults1900000000000 = void 0;
const crypto_1 = require("crypto");
function normalizeDepartmentCode(value) {
    const normalized = value.trim().replace(/^0+/, '');
    return normalized.length > 0 ? normalized : '0';
}
function formatNowAsDmyDateTime(now) {
    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}
class BackfillSucreCitiesAndDatetimeDefaults1900000000000 {
    async up(queryRunner) {
        if (queryRunner.connection.options.type !== 'mysql') {
            return;
        }
        await queryRunner.query("ALTER TABLE `cities` MODIFY COLUMN `created_at` varchar(19) NOT NULL DEFAULT ''");
        await queryRunner.query("ALTER TABLE `cities` MODIFY COLUMN `updated_at` varchar(19) NOT NULL DEFAULT ''");
        await queryRunner.query("ALTER TABLE `departments` MODIFY COLUMN `created_at` varchar(19) NOT NULL DEFAULT ''");
        await queryRunner.query("ALTER TABLE `departments` MODIFY COLUMN `updated_at` varchar(19) NOT NULL DEFAULT ''");
        const departments = (await queryRunner.query('SELECT `id`, `code` FROM `departments`'));
        const departmentIdByCode = new Map();
        for (const department of departments) {
            departmentIdByCode.set(normalizeDepartmentCode(department.code), department.id);
        }
        const sucreDepartmentId = departmentIdByCode.get('70');
        if (!sucreDepartmentId) {
            return;
        }
        const seeds = [
            { code: '70001', name: 'Sincelejo' },
            { code: '70215', name: 'Corozal' },
            { code: '70742', name: 'San Luis de Since' },
            { code: '70820', name: 'Sampues' },
            { code: '70717', name: 'San Pedro' },
        ];
        const existingRows = (await queryRunner.query('SELECT `code` FROM `cities`'));
        const existingCodes = new Set(existingRows.map((row) => row.code));
        const now = formatNowAsDmyDateTime(new Date());
        for (const seed of seeds) {
            if (existingCodes.has(seed.code)) {
                continue;
            }
            await queryRunner.query('INSERT INTO `cities` (`id`, `created_at`, `updated_at`, `name`, `code`, `department_id`) VALUES (?, ?, ?, ?, ?, ?)', [(0, crypto_1.randomUUID)(), now, now, seed.name, seed.code, sucreDepartmentId]);
        }
    }
    async down(queryRunner) {
        if (queryRunner.connection.options.type !== 'mysql') {
            return;
        }
        await queryRunner.query("DELETE FROM `cities` WHERE `code` IN ('70001', '70215', '70742', '70820', '70717')");
    }
}
exports.BackfillSucreCitiesAndDatetimeDefaults1900000000000 = BackfillSucreCitiesAndDatetimeDefaults1900000000000;
//# sourceMappingURL=1900000000000-backfill-sucre-cities-and-datetime-defaults.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddActivityAttachmentColumns1930000000000 = void 0;
const typeorm_1 = require("typeorm");
class AddActivityAttachmentColumns1930000000000 {
    async up(queryRunner) {
        if (!(await queryRunner.hasTable('academic_activities'))) {
            return;
        }
        const columnsToAdd = [];
        if (!(await queryRunner.hasColumn('academic_activities', 'attachment_url'))) {
            columnsToAdd.push(new typeorm_1.TableColumn({
                name: 'attachment_url',
                type: 'text',
                isNullable: true,
            }));
        }
        if (!(await queryRunner.hasColumn('academic_activities', 'attachment_name'))) {
            columnsToAdd.push(new typeorm_1.TableColumn({
                name: 'attachment_name',
                type: 'varchar',
                length: '255',
                isNullable: true,
            }));
        }
        if (!(await queryRunner.hasColumn('academic_activities', 'attachment_mime_type'))) {
            columnsToAdd.push(new typeorm_1.TableColumn({
                name: 'attachment_mime_type',
                type: 'varchar',
                length: '160',
                isNullable: true,
            }));
        }
        if (!(await queryRunner.hasColumn('academic_activities', 'attachment_size'))) {
            columnsToAdd.push(new typeorm_1.TableColumn({
                name: 'attachment_size',
                type: 'int',
                isNullable: true,
            }));
        }
        if (columnsToAdd.length > 0) {
            await queryRunner.addColumns('academic_activities', columnsToAdd);
        }
    }
    async down(queryRunner) {
        if (!(await queryRunner.hasTable('academic_activities'))) {
            return;
        }
        const columns = [
            'attachment_size',
            'attachment_mime_type',
            'attachment_name',
            'attachment_url',
        ];
        for (const columnName of columns) {
            if (await queryRunner.hasColumn('academic_activities', columnName)) {
                await queryRunner.dropColumn('academic_activities', columnName);
            }
        }
    }
}
exports.AddActivityAttachmentColumns1930000000000 = AddActivityAttachmentColumns1930000000000;
//# sourceMappingURL=1930000000000-add-activity-attachment-columns.js.map
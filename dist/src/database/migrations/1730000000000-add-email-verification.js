"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddEmailVerification1730000000000 = void 0;
const typeorm_1 = require("typeorm");
class AddEmailVerification1730000000000 {
    async up(queryRunner) {
        const isMysql = queryRunner.connection.options.type === 'mysql';
        await queryRunner.addColumn('users', new typeorm_1.TableColumn({
            name: 'email_verified',
            type: isMysql ? 'tinyint' : 'boolean',
            default: isMysql ? '0' : '0',
            isNullable: false,
        }));
        await queryRunner.addColumn('users', new typeorm_1.TableColumn({
            name: 'email_confirmation_token',
            type: 'varchar',
            length: '128',
            isNullable: true,
        }));
        await queryRunner.addColumn('users', new typeorm_1.TableColumn({
            name: 'email_confirmation_sent_at',
            type: isMysql ? 'timestamp' : 'datetime',
            isNullable: true,
        }));
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({
            name: 'IDX_USERS_EMAIL_CONFIRMATION_TOKEN',
            columnNames: ['email_confirmation_token'],
            isUnique: true,
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropIndex('users', 'IDX_USERS_EMAIL_CONFIRMATION_TOKEN');
        await queryRunner.dropColumn('users', 'email_confirmation_sent_at');
        await queryRunner.dropColumn('users', 'email_confirmation_token');
        await queryRunner.dropColumn('users', 'email_verified');
    }
}
exports.AddEmailVerification1730000000000 = AddEmailVerification1730000000000;
//# sourceMappingURL=1730000000000-add-email-verification.js.map
import { MigrationInterface, QueryRunner } from 'typeorm';

export class DepartmentsStringDatetimeFormat1890000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    if (queryRunner.connection.options.type !== 'mysql') {
      return;
    }

    await queryRunner.query(
      'DROP TRIGGER IF EXISTS `trg_departments_string_dates_before_insert`',
    );
    await queryRunner.query(
      'DROP TRIGGER IF EXISTS `trg_departments_string_dates_before_update`',
    );

    await queryRunner.query(
      'ALTER TABLE `departments` MODIFY COLUMN `created_at` varchar(19) NOT NULL',
    );
    await queryRunner.query(
      'ALTER TABLE `departments` MODIFY COLUMN `updated_at` varchar(19) NOT NULL',
    );

    await queryRunner.query(`
      UPDATE \`departments\`
      SET
        \`created_at\` = COALESCE(
          DATE_FORMAT(STR_TO_DATE(\`created_at\`, '%Y-%m-%d %H:%i:%s'), '%d-%m-%Y %H:%i:%s'),
          DATE_FORMAT(STR_TO_DATE(\`created_at\`, '%d-%m-%Y %H:%i:%s'), '%d-%m-%Y %H:%i:%s'),
          DATE_FORMAT(CURRENT_TIMESTAMP, '%d-%m-%Y %H:%i:%s')
        ),
        \`updated_at\` = COALESCE(
          DATE_FORMAT(STR_TO_DATE(\`updated_at\`, '%Y-%m-%d %H:%i:%s'), '%d-%m-%Y %H:%i:%s'),
          DATE_FORMAT(STR_TO_DATE(\`updated_at\`, '%d-%m-%Y %H:%i:%s'), '%d-%m-%Y %H:%i:%s'),
          DATE_FORMAT(CURRENT_TIMESTAMP, '%d-%m-%Y %H:%i:%s')
        )
    `);

    await queryRunner.query(`
      CREATE TRIGGER \`trg_departments_string_dates_before_insert\`
      BEFORE INSERT ON \`departments\`
      FOR EACH ROW
      SET
        NEW.\`created_at\` = CASE
          WHEN NEW.\`created_at\` IS NULL OR NEW.\`created_at\` = '' THEN DATE_FORMAT(CURRENT_TIMESTAMP, '%d-%m-%Y %H:%i:%s')
          WHEN NEW.\`created_at\` REGEXP '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$' THEN NEW.\`created_at\`
          WHEN NEW.\`created_at\` REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN DATE_FORMAT(STR_TO_DATE(NEW.\`created_at\`, '%Y-%m-%d %H:%i:%s'), '%d-%m-%Y %H:%i:%s')
          ELSE DATE_FORMAT(CURRENT_TIMESTAMP, '%d-%m-%Y %H:%i:%s')
        END,
        NEW.\`updated_at\` = CASE
          WHEN NEW.\`updated_at\` IS NULL OR NEW.\`updated_at\` = '' THEN DATE_FORMAT(CURRENT_TIMESTAMP, '%d-%m-%Y %H:%i:%s')
          WHEN NEW.\`updated_at\` REGEXP '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$' THEN NEW.\`updated_at\`
          WHEN NEW.\`updated_at\` REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN DATE_FORMAT(STR_TO_DATE(NEW.\`updated_at\`, '%Y-%m-%d %H:%i:%s'), '%d-%m-%Y %H:%i:%s')
          ELSE DATE_FORMAT(CURRENT_TIMESTAMP, '%d-%m-%Y %H:%i:%s')
        END
    `);

    await queryRunner.query(`
      CREATE TRIGGER \`trg_departments_string_dates_before_update\`
      BEFORE UPDATE ON \`departments\`
      FOR EACH ROW
      SET
        NEW.\`created_at\` = CASE
          WHEN NEW.\`created_at\` IS NULL OR NEW.\`created_at\` = '' THEN OLD.\`created_at\`
          WHEN NEW.\`created_at\` REGEXP '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$' THEN NEW.\`created_at\`
          WHEN NEW.\`created_at\` REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN DATE_FORMAT(STR_TO_DATE(NEW.\`created_at\`, '%Y-%m-%d %H:%i:%s'), '%d-%m-%Y %H:%i:%s')
          ELSE OLD.\`created_at\`
        END,
        NEW.\`updated_at\` = CASE
          WHEN NEW.\`updated_at\` IS NULL OR NEW.\`updated_at\` = '' THEN DATE_FORMAT(CURRENT_TIMESTAMP, '%d-%m-%Y %H:%i:%s')
          WHEN NEW.\`updated_at\` REGEXP '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$' THEN NEW.\`updated_at\`
          WHEN NEW.\`updated_at\` REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN DATE_FORMAT(STR_TO_DATE(NEW.\`updated_at\`, '%Y-%m-%d %H:%i:%s'), '%d-%m-%Y %H:%i:%s')
          ELSE DATE_FORMAT(CURRENT_TIMESTAMP, '%d-%m-%Y %H:%i:%s')
        END
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (queryRunner.connection.options.type !== 'mysql') {
      return;
    }

    await queryRunner.query(
      'DROP TRIGGER IF EXISTS `trg_departments_string_dates_before_insert`',
    );
    await queryRunner.query(
      'DROP TRIGGER IF EXISTS `trg_departments_string_dates_before_update`',
    );

    await queryRunner.query(
      'ALTER TABLE `departments` ADD COLUMN `created_at_tmp` datetime NULL AFTER `id`',
    );
    await queryRunner.query(
      'ALTER TABLE `departments` ADD COLUMN `updated_at_tmp` datetime NULL AFTER `created_at_tmp`',
    );

    await queryRunner.query(`
      UPDATE \`departments\`
      SET
        \`created_at_tmp\` = COALESCE(
          STR_TO_DATE(\`created_at\`, '%d-%m-%Y %H:%i:%s'),
          STR_TO_DATE(\`created_at\`, '%Y-%m-%d %H:%i:%s'),
          CURRENT_TIMESTAMP
        ),
        \`updated_at_tmp\` = COALESCE(
          STR_TO_DATE(\`updated_at\`, '%d-%m-%Y %H:%i:%s'),
          STR_TO_DATE(\`updated_at\`, '%Y-%m-%d %H:%i:%s'),
          CURRENT_TIMESTAMP
        )
    `);

    await queryRunner.query('ALTER TABLE `departments` DROP COLUMN `created_at`');
    await queryRunner.query('ALTER TABLE `departments` DROP COLUMN `updated_at`');

    await queryRunner.query(
      'ALTER TABLE `departments` ADD COLUMN `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER `name`',
    );
    await queryRunner.query(
      'ALTER TABLE `departments` ADD COLUMN `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER `created_at`',
    );

    await queryRunner.query(
      'UPDATE `departments` SET `created_at` = `created_at_tmp`, `updated_at` = `updated_at_tmp`',
    );

    await queryRunner.query('ALTER TABLE `departments` DROP COLUMN `created_at_tmp`');
    await queryRunner.query('ALTER TABLE `departments` DROP COLUMN `updated_at_tmp`');
  }
}

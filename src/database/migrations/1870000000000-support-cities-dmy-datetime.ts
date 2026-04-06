import { MigrationInterface, QueryRunner } from 'typeorm';

export class SupportCitiesDmyDatetime1870000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    if (queryRunner.connection.options.type !== 'mysql') {
      return;
    }

    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    );

    await queryRunner.query(
      'DROP TRIGGER IF EXISTS `trg_cities_parse_dates_before_insert`',
    );
    await queryRunner.query(
      'DROP TRIGGER IF EXISTS `trg_cities_parse_dates_before_update`',
    );

    await queryRunner.query(`
      CREATE TRIGGER \`trg_cities_parse_dates_before_insert\`
      BEFORE INSERT ON \`cities\`
      FOR EACH ROW
      SET
        NEW.\`created_at\` = CASE
          WHEN NEW.\`created_at\` IS NULL THEN CURRENT_TIMESTAMP
          WHEN CAST(NEW.\`created_at\` AS CHAR) REGEXP '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN STR_TO_DATE(CAST(NEW.\`created_at\` AS CHAR), '%d-%m-%Y %H:%i:%s')
          ELSE NEW.\`created_at\`
        END,
        NEW.\`updated_at\` = CASE
          WHEN NEW.\`updated_at\` IS NULL THEN CURRENT_TIMESTAMP
          WHEN CAST(NEW.\`updated_at\` AS CHAR) REGEXP '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN STR_TO_DATE(CAST(NEW.\`updated_at\` AS CHAR), '%d-%m-%Y %H:%i:%s')
          ELSE NEW.\`updated_at\`
        END
    `);

    await queryRunner.query(`
      CREATE TRIGGER \`trg_cities_parse_dates_before_update\`
      BEFORE UPDATE ON \`cities\`
      FOR EACH ROW
      SET
        NEW.\`created_at\` = CASE
          WHEN NEW.\`created_at\` IS NULL THEN OLD.\`created_at\`
          WHEN CAST(NEW.\`created_at\` AS CHAR) REGEXP '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN STR_TO_DATE(CAST(NEW.\`created_at\` AS CHAR), '%d-%m-%Y %H:%i:%s')
          ELSE NEW.\`created_at\`
        END,
        NEW.\`updated_at\` = CASE
          WHEN NEW.\`updated_at\` IS NULL THEN CURRENT_TIMESTAMP
          WHEN CAST(NEW.\`updated_at\` AS CHAR) REGEXP '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN STR_TO_DATE(CAST(NEW.\`updated_at\` AS CHAR), '%d-%m-%Y %H:%i:%s')
          ELSE NEW.\`updated_at\`
        END
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (queryRunner.connection.options.type !== 'mysql') {
      return;
    }

    await queryRunner.query(
      'DROP TRIGGER IF EXISTS `trg_cities_parse_dates_before_insert`',
    );
    await queryRunner.query(
      'DROP TRIGGER IF EXISTS `trg_cities_parse_dates_before_update`',
    );
  }
}

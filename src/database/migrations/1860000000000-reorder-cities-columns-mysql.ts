import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReorderCitiesColumnsMysql1860000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    if (queryRunner.connection.options.type !== 'mysql') {
      return;
    }

    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER `id`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER `created_at`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `created_by` varchar(36) NULL AFTER `updated_at`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `updated_by` varchar(36) NULL AFTER `created_by`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `deleted_at` datetime NULL AFTER `updated_by`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `status` tinyint NOT NULL DEFAULT 1 AFTER `deleted_at`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `name` varchar(120) NOT NULL AFTER `status`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `code` varchar(20) NOT NULL AFTER `name`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `department_id` varchar(36) NOT NULL AFTER `code`',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (queryRunner.connection.options.type !== 'mysql') {
      return;
    }

    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `code` varchar(20) NOT NULL AFTER `id`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `name` varchar(120) NOT NULL AFTER `code`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `department_id` varchar(36) NOT NULL AFTER `name`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER `department_id`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER `created_at`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `created_by` varchar(36) NULL AFTER `updated_at`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `updated_by` varchar(36) NULL AFTER `created_by`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `deleted_at` datetime NULL AFTER `updated_by`',
    );
    await queryRunner.query(
      'ALTER TABLE `cities` MODIFY COLUMN `status` tinyint NOT NULL DEFAULT 1 AFTER `deleted_at`',
    );
  }
}

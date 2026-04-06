import { Column, Entity, Index } from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';

@Entity({ name: 'identification_types' })
@Index('UQ_IDENTIFICATION_TYPES_CODE', ['code'], { unique: true })
@Index('IDX_IDENTIFICATION_TYPES_NAME', ['name'])
@Index('IDX_IDENTIFICATION_TYPES_IS_ACTIVE', ['isActive'])
export class IdentificationTypeEntity extends AppBaseEntity {
  @Column({ type: 'varchar', length: 20 })
  code: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}

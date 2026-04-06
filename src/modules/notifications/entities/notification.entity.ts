import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { AppBaseEntity } from '../../../common/entities/app-base.entity';
import { UserEntity } from '../../user/user.entity';

@Entity({ name: 'notifications' })
@Index('IDX_NOTIFICATIONS_USER_ID', ['userId'])
@Index('IDX_NOTIFICATIONS_USER_READ', ['userId', 'isRead'])
@Index('IDX_NOTIFICATIONS_USER_CREATED_AT', ['userId', 'createdAt'])
export class NotificationEntity extends AppBaseEntity {
  @Column({ name: 'userId', type: 'varchar', length: 36 })
  userId: string;

  @ManyToOne(() => UserEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({ length: 40 })
  type: string;

  @Column({ length: 180 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'text', nullable: true })
  metadata: string | null;

  @Column({ name: 'is_read', default: false })
  isRead: boolean;

  @Column({ name: 'read_at', type: 'datetime', nullable: true })
  readAt: Date | null;
}

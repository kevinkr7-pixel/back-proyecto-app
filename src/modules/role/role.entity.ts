import { Column, Entity, OneToMany } from 'typeorm';

import { AppBaseEntity } from '../../common/entities/app-base.entity';
import { UserEntity } from '../user/user.entity';

@Entity({ name: 'roles' })
export class RoleEntity extends AppBaseEntity {
  @Column({ unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @OneToMany(() => UserEntity, (user) => user.role)
  users: UserEntity[];
}

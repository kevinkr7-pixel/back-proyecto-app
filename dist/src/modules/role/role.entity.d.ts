import { AppBaseEntity } from '../../common/entities/app-base.entity';
import { UserEntity } from '../user/user.entity';
export declare class RoleEntity extends AppBaseEntity {
    name: string;
    description: string | null;
    users: UserEntity[];
}

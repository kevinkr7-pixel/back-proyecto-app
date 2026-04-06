import { RoleName } from '../../modules/role/role.enum';
export interface JwtPayload {
    sub: string;
    email: string;
    role: RoleName;
}

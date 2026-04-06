import { RoleName } from '../../modules/role/role.enum';
interface AuthRole {
    id: string;
    name: RoleName;
    description: string | null;
}
export interface AuthenticatedUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    isActive: boolean;
    instructorId?: string | null;
    role: AuthRole;
}
export {};

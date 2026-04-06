import { CreateRoleDto } from './dto/create-role.dto';
import { RoleService } from './role.service';
export declare class RoleController {
    private readonly roleService;
    constructor(roleService: RoleService);
    findAll(): Promise<import("./role.entity").RoleEntity[]>;
    create(createRoleDto: CreateRoleDto): Promise<import("./role.entity").RoleEntity>;
}

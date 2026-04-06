import { Repository } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { RoleEntity } from './role.entity';
export declare class RoleService {
    private readonly roleRepository;
    constructor(roleRepository: Repository<RoleEntity>);
    findAll(): Promise<RoleEntity[]>;
    findByName(name: string): Promise<RoleEntity | null>;
    findByNameOrFail(name: string): Promise<RoleEntity>;
    create(createRoleDto: CreateRoleDto): Promise<RoleEntity>;
    createIfMissing(name: string, description: string): Promise<RoleEntity>;
}

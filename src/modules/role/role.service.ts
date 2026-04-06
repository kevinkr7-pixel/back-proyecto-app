import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateRoleDto } from './dto/create-role.dto';
import { RoleEntity } from './role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
  ) {}

  async findAll(): Promise<RoleEntity[]> {
    return this.roleRepository.find({ order: { name: 'ASC' } });
  }

  async findByName(name: string): Promise<RoleEntity | null> {
    return this.roleRepository.findOne({ where: { name } });
  }

  async findByNameOrFail(name: string): Promise<RoleEntity> {
    const role = await this.findByName(name);

    if (!role) {
      throw new NotFoundException(`No existe el rol: ${name}`);
    }

    return role;
  }

  async create(createRoleDto: CreateRoleDto): Promise<RoleEntity> {
    const existingRole = await this.findByName(createRoleDto.name);

    if (existingRole) {
      throw new ConflictException('El rol ya existe');
    }

    const role = this.roleRepository.create({
      name: createRoleDto.name,
      description: createRoleDto.description ?? null,
    });

    return this.roleRepository.save(role);
  }

  async createIfMissing(name: string, description: string): Promise<RoleEntity> {
    const existingRole = await this.findByName(name);

    if (existingRole) {
      return existingRole;
    }

    const role = this.roleRepository.create({
      name,
      description,
    });

    return this.roleRepository.save(role);
  }
}

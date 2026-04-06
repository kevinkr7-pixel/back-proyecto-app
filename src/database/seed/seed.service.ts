import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RoleEntity } from '../../modules/role/role.entity';
import { RoleName } from '../../modules/role/role.enum';
import { RoleService } from '../../modules/role/role.service';
import { UserEntity } from '../../modules/user/user.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    private readonly roleService: RoleService,
    private readonly configService: ConfigService,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedRoles();
    await this.seedAdmin();
  }

  private async seedRoles(): Promise<void> {
    await this.roleService.createIfMissing(
      RoleName.ADMINISTRADOR,
      'Administra toda la plataforma',
    );

    await this.roleService.createIfMissing(
      RoleName.INSTRUCTOR,
      'Gestiona cursos y estudiantes asignados',
    );

    await this.roleService.createIfMissing(
      RoleName.ESTUDIANTE,
      'Accede a cursos y actividades',
    );
  }

  private async seedAdmin(): Promise<void> {
    const adminEmail = this.configService.get<string>('ADMIN_EMAIL', 'admin@sena.local');
    const adminPassword = this.configService.get<string>('ADMIN_PASSWORD', 'Admin123*');
    const adminFirstName = this.configService.get<string>('ADMIN_FIRST_NAME', 'Super');
    const adminLastName = this.configService.get<string>('ADMIN_LAST_NAME', 'Admin');

    const existingAdmin = await this.userRepository.findOne({
      where: { email: adminEmail },
    });

    if (existingAdmin) {
      if (!existingAdmin.emailVerified) {
        existingAdmin.emailVerified = true;
        existingAdmin.emailConfirmationToken = null;
        existingAdmin.emailConfirmationSentAt = null;
        await this.userRepository.save(existingAdmin);
      }
      return;
    }

    const adminRole = await this.roleRepository.findOne({
      where: { name: RoleName.ADMINISTRADOR },
    });

    if (!adminRole) {
      return;
    }

    const admin = this.userRepository.create({
      email: adminEmail,
      password: adminPassword,
      firstName: adminFirstName,
      lastName: adminLastName,
      role: adminRole,
      isActive: true,
      emailVerified: true,
      emailConfirmationToken: null,
      emailConfirmationSentAt: null,
    });

    await this.userRepository.save(admin);

    // eslint-disable-next-line no-console
    console.info(`Usuario administrador inicial creado: ${adminEmail}`);
  }
}

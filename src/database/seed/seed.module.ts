import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RoleModule } from '../../modules/role/role.module';
import { RoleEntity } from '../../modules/role/role.entity';
import { UserEntity } from '../../modules/user/user.entity';
import { SeedService } from './seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, RoleEntity]), RoleModule],
  providers: [SeedService],
})
export class SeedModule {}

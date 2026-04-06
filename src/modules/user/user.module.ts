import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { IdentificationTypeEntity } from '../identification-types/entities/identification-type.entity';
import { CityEntity } from '../locations/entities/city.entity';
import { DepartmentEntity } from '../locations/entities/department.entity';
import { RoleModule } from '../role/role.module';
import { UserController } from './user.controller';
import { UserEntity } from './user.entity';
import { UserService } from './user.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      DepartmentEntity,
      CityEntity,
      IdentificationTypeEntity,
    ]),
    RoleModule,
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService, TypeOrmModule],
})
export class UserModule {}

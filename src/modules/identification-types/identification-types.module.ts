import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { IdentificationTypeEntity } from './entities/identification-type.entity';
import { IdentificationTypesController } from './identification-types.controller';
import { IdentificationTypesService } from './identification-types.service';

@Module({
  imports: [TypeOrmModule.forFeature([IdentificationTypeEntity])],
  controllers: [IdentificationTypesController],
  providers: [IdentificationTypesService],
  exports: [IdentificationTypesService, TypeOrmModule],
})
export class IdentificationTypesModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProgramEntity } from '../academic/entities/program.entity';
import { SubjectEntity } from '../academic/entities/subject.entity';
import { ProgramsController } from './programs.controller';
import { ProgramsService } from './programs.service';

@Module({
  imports: [TypeOrmModule.forFeature([ProgramEntity, SubjectEntity])],
  controllers: [ProgramsController],
  providers: [ProgramsService],
  exports: [ProgramsService, TypeOrmModule],
})
export class ProgramsModule {}

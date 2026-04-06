import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AuthUser } from '../../common/decorators/auth-user.decorator';
import type { PageDto } from '../../common/dto/page.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { RoleName } from '../role/role.enum';
import { CreateProgramDto } from './dto/create-program.dto';
import { ProgramPageOptionsDto } from './dto/program-page-options.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ProgramsService } from './programs.service';
import type { ProgramResponse } from './programs.types';

@Controller('academic/programs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProgramsController {
  constructor(private readonly programsService: ProgramsService) {}

  @Get()
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  listPrograms(
    @Query() pageOptionsDto: ProgramPageOptionsDto,
  ): Promise<PageDto<ProgramResponse>> {
    return this.programsService.listPrograms(pageOptionsDto);
  }

  @Get(':programId')
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  getProgram(
    @Param('programId', new ParseUUIDPipe()) programId: string,
  ): Promise<ProgramResponse> {
    return this.programsService.getProgram(programId);
  }

  @Post()
  @Roles(RoleName.ADMINISTRADOR)
  createProgram(
    @AuthUser() user: AuthenticatedUser,
    @Body() createProgramDto: CreateProgramDto,
  ) {
    return this.programsService.createProgram(createProgramDto, user.id);
  }

  @Patch(':programId')
  @Roles(RoleName.ADMINISTRADOR)
  updateProgram(
    @Param('programId', new ParseUUIDPipe()) programId: string,
    @Body() updateProgramDto: UpdateProgramDto,
  ) {
    return this.programsService.updateProgram(programId, updateProgramDto);
  }

  @Delete(':programId')
  @Roles(RoleName.ADMINISTRADOR)
  deleteProgram(@Param('programId', new ParseUUIDPipe()) programId: string) {
    return this.programsService.deleteProgram(programId);
  }
}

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
import { CreateSubjectDto } from './dto/create-subject.dto';
import { SubjectPageOptionsDto } from './dto/subject-page-options.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import {
  SubjectListResponse,
  SubjectsService,
} from './subjects.service';

@Controller('academic')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Get('subjects')
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  listSubjects(
    @Query() pageOptionsDto: SubjectPageOptionsDto,
  ): Promise<PageDto<SubjectListResponse>> {
    return this.subjectsService.listSubjects(pageOptionsDto);
  }

  @Get('subjects/:subjectId')
  @Roles(RoleName.ADMINISTRADOR, RoleName.INSTRUCTOR, RoleName.ESTUDIANTE)
  getSubject(
    @Param('subjectId', new ParseUUIDPipe()) subjectId: string,
  ): Promise<SubjectListResponse> {
    return this.subjectsService.getSubject(subjectId);
  }

  @Post('programs/:programId/subjects')
  @Roles(RoleName.ADMINISTRADOR)
  createSubject(
    @Param('programId', new ParseUUIDPipe()) programId: string,
    @AuthUser() user: AuthenticatedUser,
    @Body() createSubjectDto: CreateSubjectDto,
  ) {
    return this.subjectsService.createSubject(programId, createSubjectDto, user.id);
  }

  @Patch('subjects/:subjectId')
  @Roles(RoleName.ADMINISTRADOR)
  updateSubject(
    @Param('subjectId', new ParseUUIDPipe()) subjectId: string,
    @Body() updateSubjectDto: UpdateSubjectDto,
  ) {
    return this.subjectsService.updateSubject(subjectId, updateSubjectDto);
  }

  @Delete('subjects/:subjectId')
  @Roles(RoleName.ADMINISTRADOR)
  deleteSubject(@Param('subjectId', new ParseUUIDPipe()) subjectId: string) {
    return this.subjectsService.deleteSubject(subjectId);
  }
}

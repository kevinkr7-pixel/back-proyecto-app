import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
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
import { AssignInstructorDto } from './dto/assign-instructor.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserPageOptionsDto } from './dto/user-page-options.dto';
import { PublicUser, UserService, UserStatsResponse } from './user.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  me(@AuthUser() user: AuthenticatedUser): Promise<PublicUser> {
    return this.userService.findPublicById(user.id);
  }

  @Get()
  @Roles(RoleName.ADMINISTRADOR)
  findAll(@Query() pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>> {
    return this.userService.findAll(pageOptionsDto);
  }

  @Get('instructors')
  @Roles(RoleName.ADMINISTRADOR)
  findInstructors(
    @Query() pageOptionsDto: UserPageOptionsDto,
  ): Promise<PageDto<PublicUser>> {
    return this.userService.findInstructors(pageOptionsDto);
  }

  @Get('students')
  @Roles(RoleName.ADMINISTRADOR)
  findStudents(
    @Query() pageOptionsDto: UserPageOptionsDto,
  ): Promise<PageDto<PublicUser>> {
    return this.userService.findStudents(pageOptionsDto);
  }

  @Get('stats')
  @Roles(RoleName.ADMINISTRADOR)
  getStats(): Promise<UserStatsResponse> {
    return this.userService.getUserStats();
  }

  @Get('my-students')
  @Roles(RoleName.INSTRUCTOR)
  findMyStudents(
    @AuthUser() user: AuthenticatedUser,
    @Query() pageOptionsDto: UserPageOptionsDto,
  ): Promise<PageDto<PublicUser>> {
    return this.userService.findStudentsByInstructor(user.id, pageOptionsDto);
  }

  @Get(':id')
  @Roles(RoleName.ADMINISTRADOR)
  findById(@Param('id') id: string): Promise<PublicUser> {
    return this.userService.findPublicById(id);
  }

  @Patch('me')
  updateMyProfile(
    @AuthUser() user: AuthenticatedUser,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.userService.updateMyProfile(user.id, updateProfileDto);
  }

  @Post()
  @Roles(RoleName.ADMINISTRADOR)
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Patch(':id/instructor')
  @Roles(RoleName.ADMINISTRADOR)
  assignInstructor(
    @Param('id') id: string,
    @Body() assignInstructorDto: AssignInstructorDto,
  ) {
    return this.userService.assignInstructorToStudent(id, assignInstructorDto);
  }

  @Patch(':id')
  @Roles(RoleName.ADMINISTRADOR)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.updateByAdmin(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMINISTRADOR)
  remove(@Param('id') id: string) {
    return this.userService.deleteByAdmin(id);
  }
}

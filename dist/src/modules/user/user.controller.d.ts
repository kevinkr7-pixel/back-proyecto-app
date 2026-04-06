import type { PageDto } from '../../common/dto/page.dto';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AssignInstructorDto } from './dto/assign-instructor.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserPageOptionsDto } from './dto/user-page-options.dto';
import { PublicUser, UserService, UserStatsResponse } from './user.service';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    me(user: AuthenticatedUser): Promise<PublicUser>;
    findAll(pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>>;
    findInstructors(pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>>;
    findStudents(pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>>;
    getStats(): Promise<UserStatsResponse>;
    findMyStudents(user: AuthenticatedUser, pageOptionsDto: UserPageOptionsDto): Promise<PageDto<PublicUser>>;
    findById(id: string): Promise<PublicUser>;
    updateMyProfile(user: AuthenticatedUser, updateProfileDto: UpdateProfileDto): Promise<PublicUser>;
    create(createUserDto: CreateUserDto): Promise<PublicUser>;
    assignInstructor(id: string, assignInstructorDto: AssignInstructorDto): Promise<PublicUser>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<PublicUser>;
    remove(id: string): Promise<void>;
}

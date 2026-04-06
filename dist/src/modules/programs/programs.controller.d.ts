import type { PageDto } from '../../common/dto/page.dto';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CreateProgramDto } from './dto/create-program.dto';
import { ProgramPageOptionsDto } from './dto/program-page-options.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ProgramsService } from './programs.service';
import type { ProgramResponse } from './programs.types';
export declare class ProgramsController {
    private readonly programsService;
    constructor(programsService: ProgramsService);
    listPrograms(pageOptionsDto: ProgramPageOptionsDto): Promise<PageDto<ProgramResponse>>;
    getProgram(programId: string): Promise<ProgramResponse>;
    createProgram(user: AuthenticatedUser, createProgramDto: CreateProgramDto): Promise<ProgramResponse>;
    updateProgram(programId: string, updateProgramDto: UpdateProgramDto): Promise<ProgramResponse>;
    deleteProgram(programId: string): Promise<void>;
}

import { Repository } from 'typeorm';
import { PageDto } from '../../common/dto/page.dto';
import { ProgramEntity } from '../academic/entities/program.entity';
import { CreateProgramDto } from './dto/create-program.dto';
import { ProgramPageOptionsDto } from './dto/program-page-options.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ProgramResponse } from './programs.types';
export declare class ProgramsService {
    private readonly programRepository;
    constructor(programRepository: Repository<ProgramEntity>);
    listAllPrograms(): Promise<ProgramResponse[]>;
    listPrograms(pageOptionsDto: ProgramPageOptionsDto): Promise<PageDto<ProgramResponse>>;
    getProgram(programId: string): Promise<ProgramResponse>;
    createProgram(createProgramDto: CreateProgramDto, actorUserId: string): Promise<ProgramResponse>;
    updateProgram(programId: string, updateProgramDto: UpdateProgramDto): Promise<ProgramResponse>;
    deleteProgram(programId: string): Promise<void>;
    validateProgramIds(programIds: string[]): Promise<void>;
    getProgramsByIds(programIds: string[]): Promise<ProgramResponse[]>;
    findProgramBaseByIdOrFail(programId: string): Promise<ProgramEntity>;
    private findProgramByIdOrFail;
    private assertProgramDoesNotExist;
    private toProgramResponse;
    private toSubjectResponse;
    private normalizeRequired;
    private normalizeOptional;
}

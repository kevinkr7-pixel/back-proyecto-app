import { Repository } from 'typeorm';
import { PageDto } from '../../common/dto/page.dto';
import { SubjectEntity } from '../academic/entities/subject.entity';
import { ProgramsService } from '../programs/programs.service';
import { ProgramSubjectResponse } from '../programs/programs.types';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { SubjectPageOptionsDto } from './dto/subject-page-options.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
interface SubjectProgramSummary {
    id: string;
    name: string;
    code: string;
}
export interface SubjectListResponse extends ProgramSubjectResponse {
    program: SubjectProgramSummary;
}
export declare class SubjectsService {
    private readonly subjectRepository;
    private readonly programsService;
    constructor(subjectRepository: Repository<SubjectEntity>, programsService: ProgramsService);
    listSubjects(pageOptionsDto: SubjectPageOptionsDto): Promise<PageDto<SubjectListResponse>>;
    getSubject(subjectId: string): Promise<SubjectListResponse>;
    createSubject(programId: string, createSubjectDto: CreateSubjectDto, actorUserId: string): Promise<ProgramSubjectResponse>;
    updateSubject(subjectId: string, updateSubjectDto: UpdateSubjectDto): Promise<ProgramSubjectResponse>;
    deleteSubject(subjectId: string): Promise<void>;
    private assertSubjectCodeDoesNotExist;
    private toSubjectResponse;
    private toSubjectListResponse;
    private normalizeRequired;
    private normalizeOptional;
}
export {};

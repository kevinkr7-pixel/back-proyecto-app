import type { PageDto } from '../../common/dto/page.dto';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { SubjectPageOptionsDto } from './dto/subject-page-options.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { SubjectListResponse, SubjectsService } from './subjects.service';
export declare class SubjectsController {
    private readonly subjectsService;
    constructor(subjectsService: SubjectsService);
    listSubjects(pageOptionsDto: SubjectPageOptionsDto): Promise<PageDto<SubjectListResponse>>;
    getSubject(subjectId: string): Promise<SubjectListResponse>;
    createSubject(programId: string, user: AuthenticatedUser, createSubjectDto: CreateSubjectDto): Promise<import("../programs/programs.types").ProgramSubjectResponse>;
    updateSubject(subjectId: string, updateSubjectDto: UpdateSubjectDto): Promise<import("../programs/programs.types").ProgramSubjectResponse>;
    deleteSubject(subjectId: string): Promise<void>;
}

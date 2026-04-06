"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubjectsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const page_dto_1 = require("../../common/dto/page.dto");
const page_meta_dto_1 = require("../../common/dto/page-meta.dto");
const subject_entity_1 = require("../academic/entities/subject.entity");
const programs_service_1 = require("../programs/programs.service");
let SubjectsService = class SubjectsService {
    subjectRepository;
    programsService;
    constructor(subjectRepository, programsService) {
        this.subjectRepository = subjectRepository;
        this.programsService = programsService;
    }
    async listSubjects(pageOptionsDto) {
        const query = this.subjectRepository
            .createQueryBuilder('subject')
            .leftJoinAndSelect('subject.program', 'program')
            .orderBy('program.name', 'ASC')
            .addOrderBy('subject.name', 'ASC');
        if (pageOptionsDto.programId) {
            query.andWhere('subject.programId = :programId', {
                programId: pageOptionsDto.programId,
            });
        }
        if (typeof pageOptionsDto.isActive === 'boolean') {
            query.andWhere('subject.isActive = :isActive', {
                isActive: pageOptionsDto.isActive,
            });
        }
        const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();
        if (normalizedSearch) {
            const search = `%${normalizedSearch}%`;
            query.andWhere(new typeorm_2.Brackets((subQuery) => {
                subQuery
                    .where('LOWER(subject.name) LIKE :search', { search })
                    .orWhere('LOWER(subject.code) LIKE :search', { search })
                    .orWhere('LOWER(subject.description) LIKE :search', { search })
                    .orWhere('LOWER(program.name) LIKE :search', { search })
                    .orWhere('LOWER(program.code) LIKE :search', { search });
            }));
        }
        query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);
        const [items, itemCount] = await query.getManyAndCount();
        const pageMetaDto = new page_meta_dto_1.PageMetaDto({ pageOptionsDto, itemCount });
        return new page_dto_1.PageDto(items.map((item) => this.toSubjectListResponse(item)), pageMetaDto);
    }
    async getSubject(subjectId) {
        const subject = await this.subjectRepository
            .createQueryBuilder('subject')
            .leftJoinAndSelect('subject.program', 'program')
            .where('subject.id = :subjectId', { subjectId })
            .getOne();
        if (!subject) {
            throw new common_1.NotFoundException('Materia no encontrada');
        }
        return this.toSubjectListResponse(subject);
    }
    async createSubject(programId, createSubjectDto, actorUserId) {
        const program = await this.programsService.findProgramBaseByIdOrFail(programId);
        const name = this.normalizeRequired(createSubjectDto.name, 'nombre de la materia');
        const code = this.normalizeRequired(createSubjectDto.code, 'código de la materia');
        await this.assertSubjectCodeDoesNotExist(program.id, code);
        const subject = this.subjectRepository.create({
            programId: program.id,
            program,
            name,
            code,
            description: this.normalizeOptional(createSubjectDto.description),
            isActive: createSubjectDto.isActive ?? true,
            createdByUserId: actorUserId,
        });
        const savedSubject = await this.subjectRepository.save(subject);
        return this.toSubjectResponse(savedSubject);
    }
    async updateSubject(subjectId, updateSubjectDto) {
        const subject = await this.subjectRepository.findOne({ where: { id: subjectId } });
        if (!subject) {
            throw new common_1.NotFoundException('Materia no encontrada');
        }
        if (typeof updateSubjectDto.name === 'string') {
            subject.name = this.normalizeRequired(updateSubjectDto.name, 'nombre de la materia');
        }
        if (typeof updateSubjectDto.code === 'string') {
            const normalizedCode = this.normalizeRequired(updateSubjectDto.code, 'código de la materia');
            if (normalizedCode !== subject.code) {
                await this.assertSubjectCodeDoesNotExist(subject.programId, normalizedCode, subject.id);
            }
            subject.code = normalizedCode;
        }
        if (typeof updateSubjectDto.description === 'string') {
            subject.description = this.normalizeOptional(updateSubjectDto.description);
        }
        if (typeof updateSubjectDto.isActive === 'boolean') {
            subject.isActive = updateSubjectDto.isActive;
        }
        const savedSubject = await this.subjectRepository.save(subject);
        return this.toSubjectResponse(savedSubject);
    }
    async deleteSubject(subjectId) {
        const subject = await this.subjectRepository.findOne({ where: { id: subjectId } });
        if (!subject) {
            throw new common_1.NotFoundException('Materia no encontrada');
        }
        await this.subjectRepository.remove(subject);
    }
    async assertSubjectCodeDoesNotExist(programId, code, excludeId) {
        const query = this.subjectRepository
            .createQueryBuilder('subject')
            .where('subject.programId = :programId', { programId })
            .andWhere('LOWER(subject.code) = LOWER(:code)', { code });
        if (excludeId) {
            query.andWhere('subject.id != :excludeId', { excludeId });
        }
        const existingSubject = await query.getOne();
        if (existingSubject) {
            throw new common_1.ConflictException('Ya existe una materia con ese código en el programa');
        }
    }
    toSubjectResponse(subject) {
        return {
            id: subject.id,
            name: subject.name,
            code: subject.code,
            description: subject.description,
            isActive: subject.isActive,
            createdByUserId: subject.createdByUserId,
        };
    }
    toSubjectListResponse(subject) {
        if (!subject.program) {
            throw new common_1.NotFoundException('Programa de la materia no encontrado');
        }
        return {
            ...this.toSubjectResponse(subject),
            program: {
                id: subject.program.id,
                name: subject.program.name,
                code: subject.program.code,
            },
        };
    }
    normalizeRequired(value, fieldLabel) {
        const normalized = value.trim();
        if (normalized.length === 0) {
            throw new common_1.BadRequestException(`El ${fieldLabel} es obligatorio`);
        }
        return normalized;
    }
    normalizeOptional(value) {
        if (typeof value !== 'string') {
            return null;
        }
        const normalized = value.trim();
        return normalized.length > 0 ? normalized : null;
    }
};
exports.SubjectsService = SubjectsService;
exports.SubjectsService = SubjectsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(subject_entity_1.SubjectEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        programs_service_1.ProgramsService])
], SubjectsService);
//# sourceMappingURL=subjects.service.js.map
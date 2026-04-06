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
exports.ProgramsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const page_dto_1 = require("../../common/dto/page.dto");
const page_meta_dto_1 = require("../../common/dto/page-meta.dto");
const program_entity_1 = require("../academic/entities/program.entity");
let ProgramsService = class ProgramsService {
    programRepository;
    constructor(programRepository) {
        this.programRepository = programRepository;
    }
    async listAllPrograms() {
        const programs = await this.programRepository
            .createQueryBuilder('program')
            .leftJoinAndSelect('program.subjects', 'subject')
            .orderBy('program.name', 'ASC')
            .addOrderBy('subject.name', 'ASC')
            .getMany();
        return programs.map((program) => this.toProgramResponse(program));
    }
    async listPrograms(pageOptionsDto) {
        const query = this.programRepository
            .createQueryBuilder('program')
            .orderBy('program.name', 'ASC');
        const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();
        if (normalizedSearch) {
            const search = `%${normalizedSearch}%`;
            query.andWhere(new typeorm_2.Brackets((subQuery) => {
                subQuery
                    .where('LOWER(program.name) LIKE :search', { search })
                    .orWhere('LOWER(program.code) LIKE :search', { search })
                    .orWhere('LOWER(program.description) LIKE :search', { search });
            }));
        }
        if (typeof pageOptionsDto.isActive === 'boolean') {
            query.andWhere('program.isActive = :isActive', {
                isActive: pageOptionsDto.isActive,
            });
        }
        query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);
        const [programRows, itemCount] = await query.getManyAndCount();
        if (programRows.length === 0) {
            return new page_dto_1.PageDto([], new page_meta_dto_1.PageMetaDto({ pageOptionsDto, itemCount }));
        }
        const programIds = programRows.map((program) => program.id);
        const programsWithSubjects = await this.programRepository
            .createQueryBuilder('program')
            .leftJoinAndSelect('program.subjects', 'subject')
            .where('program.id IN (:...programIds)', { programIds })
            .orderBy('program.name', 'ASC')
            .addOrderBy('subject.name', 'ASC')
            .getMany();
        const programsById = new Map(programsWithSubjects.map((program) => [program.id, program]));
        const orderedPrograms = programRows
            .map((program) => programsById.get(program.id))
            .filter((program) => !!program);
        return new page_dto_1.PageDto(orderedPrograms.map((program) => this.toProgramResponse(program)), new page_meta_dto_1.PageMetaDto({ pageOptionsDto, itemCount }));
    }
    async getProgram(programId) {
        const program = await this.findProgramByIdOrFail(programId);
        return this.toProgramResponse(program);
    }
    async createProgram(createProgramDto, actorUserId) {
        const name = this.normalizeRequired(createProgramDto.name, 'nombre del programa');
        const code = this.normalizeRequired(createProgramDto.code, 'código del programa');
        await this.assertProgramDoesNotExist(name, code);
        const program = this.programRepository.create({
            name,
            code,
            description: this.normalizeOptional(createProgramDto.description),
            isActive: createProgramDto.isActive ?? true,
            createdByUserId: actorUserId,
        });
        const savedProgram = await this.programRepository.save(program);
        const reloaded = await this.findProgramByIdOrFail(savedProgram.id);
        return this.toProgramResponse(reloaded);
    }
    async updateProgram(programId, updateProgramDto) {
        const program = await this.findProgramByIdOrFail(programId);
        const nextName = typeof updateProgramDto.name === 'string'
            ? this.normalizeRequired(updateProgramDto.name, 'nombre del programa')
            : program.name;
        const nextCode = typeof updateProgramDto.code === 'string'
            ? this.normalizeRequired(updateProgramDto.code, 'código del programa')
            : program.code;
        if (nextName !== program.name || nextCode !== program.code) {
            await this.assertProgramDoesNotExist(nextName, nextCode, program.id);
        }
        program.name = nextName;
        program.code = nextCode;
        if (typeof updateProgramDto.description === 'string') {
            program.description = this.normalizeOptional(updateProgramDto.description);
        }
        if (typeof updateProgramDto.isActive === 'boolean') {
            program.isActive = updateProgramDto.isActive;
        }
        await this.programRepository.save(program);
        const reloaded = await this.findProgramByIdOrFail(program.id);
        return this.toProgramResponse(reloaded);
    }
    async deleteProgram(programId) {
        const program = await this.findProgramBaseByIdOrFail(programId);
        await this.programRepository.remove(program);
    }
    async validateProgramIds(programIds) {
        if (programIds.length === 0) {
            return;
        }
        const uniqueProgramIds = [...new Set(programIds)];
        const programs = await this.programRepository.find({
            where: { id: (0, typeorm_2.In)(uniqueProgramIds) },
            select: ['id'],
        });
        if (programs.length !== uniqueProgramIds.length) {
            throw new common_1.BadRequestException('Uno o más programas no existen');
        }
    }
    async getProgramsByIds(programIds) {
        if (programIds.length === 0) {
            return [];
        }
        const uniqueProgramIds = [...new Set(programIds)];
        const programs = await this.programRepository
            .createQueryBuilder('program')
            .leftJoinAndSelect('program.subjects', 'subject')
            .where('program.id IN (:...programIds)', { programIds: uniqueProgramIds })
            .orderBy('program.name', 'ASC')
            .addOrderBy('subject.name', 'ASC')
            .getMany();
        return programs.map((program) => this.toProgramResponse(program));
    }
    async findProgramBaseByIdOrFail(programId) {
        const program = await this.programRepository.findOne({ where: { id: programId } });
        if (!program) {
            throw new common_1.NotFoundException('Programa no encontrado');
        }
        return program;
    }
    async findProgramByIdOrFail(programId) {
        const program = await this.programRepository
            .createQueryBuilder('program')
            .leftJoinAndSelect('program.subjects', 'subject')
            .where('program.id = :programId', { programId })
            .orderBy('subject.name', 'ASC')
            .getOne();
        if (!program) {
            throw new common_1.NotFoundException('Programa no encontrado');
        }
        return program;
    }
    async assertProgramDoesNotExist(name, code, excludeId) {
        const query = this.programRepository
            .createQueryBuilder('program')
            .where(new typeorm_2.Brackets((subQuery) => {
            subQuery
                .where('LOWER(program.name) = LOWER(:name)', { name })
                .orWhere('LOWER(program.code) = LOWER(:code)', { code });
        }));
        if (excludeId) {
            query.andWhere('program.id != :excludeId', { excludeId });
        }
        const existingProgram = await query.getOne();
        if (existingProgram) {
            throw new common_1.ConflictException('Ya existe un programa con ese nombre o código');
        }
    }
    toProgramResponse(program) {
        return {
            id: program.id,
            name: program.name,
            code: program.code,
            description: program.description,
            isActive: program.isActive,
            createdByUserId: program.createdByUserId,
            subjects: (program.subjects ?? [])
                .slice()
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((subject) => this.toSubjectResponse(subject)),
        };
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
exports.ProgramsService = ProgramsService;
exports.ProgramsService = ProgramsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(program_entity_1.ProgramEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ProgramsService);
//# sourceMappingURL=programs.service.js.map
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository } from 'typeorm';

import { PageDto } from '../../common/dto/page.dto';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { ProgramEntity } from '../academic/entities/program.entity';
import { SubjectEntity } from '../academic/entities/subject.entity';
import { CreateProgramDto } from './dto/create-program.dto';
import { ProgramPageOptionsDto } from './dto/program-page-options.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ProgramResponse, ProgramSubjectResponse } from './programs.types';

@Injectable()
export class ProgramsService {
  constructor(
    @InjectRepository(ProgramEntity)
    private readonly programRepository: Repository<ProgramEntity>,
  ) {}

  async listAllPrograms(): Promise<ProgramResponse[]> {
    const programs = await this.programRepository
      .createQueryBuilder('program')
      .leftJoinAndSelect('program.subjects', 'subject')
      .orderBy('program.name', 'ASC')
      .addOrderBy('subject.name', 'ASC')
      .getMany();

    return programs.map((program) => this.toProgramResponse(program));
  }

  async listPrograms(
    pageOptionsDto: ProgramPageOptionsDto,
  ): Promise<PageDto<ProgramResponse>> {
    const query = this.programRepository
      .createQueryBuilder('program')
      .orderBy('program.name', 'ASC');

    const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;

      query.andWhere(
        new Brackets((subQuery) => {
          subQuery
            .where('LOWER(program.name) LIKE :search', { search })
            .orWhere('LOWER(program.code) LIKE :search', { search })
            .orWhere('LOWER(program.description) LIKE :search', { search });
        }),
      );
    }

    if (typeof pageOptionsDto.isActive === 'boolean') {
      query.andWhere('program.isActive = :isActive', {
        isActive: pageOptionsDto.isActive,
      });
    }

    query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);

    const [programRows, itemCount] = await query.getManyAndCount();

    if (programRows.length === 0) {
      return new PageDto(
        [],
        new PageMetaDto({ pageOptionsDto, itemCount }),
      );
    }

    const programIds = programRows.map((program) => program.id);
    const programsWithSubjects = await this.programRepository
      .createQueryBuilder('program')
      .leftJoinAndSelect('program.subjects', 'subject')
      .where('program.id IN (:...programIds)', { programIds })
      .orderBy('program.name', 'ASC')
      .addOrderBy('subject.name', 'ASC')
      .getMany();

    const programsById = new Map(
      programsWithSubjects.map((program) => [program.id, program]),
    );

    const orderedPrograms = programRows
      .map((program) => programsById.get(program.id))
      .filter((program): program is ProgramEntity => !!program);

    return new PageDto(
      orderedPrograms.map((program) => this.toProgramResponse(program)),
      new PageMetaDto({ pageOptionsDto, itemCount }),
    );
  }

  async getProgram(programId: string): Promise<ProgramResponse> {
    const program = await this.findProgramByIdOrFail(programId);

    return this.toProgramResponse(program);
  }

  async createProgram(
    createProgramDto: CreateProgramDto,
    actorUserId: string,
  ): Promise<ProgramResponse> {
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

  async updateProgram(
    programId: string,
    updateProgramDto: UpdateProgramDto,
  ): Promise<ProgramResponse> {
    const program = await this.findProgramByIdOrFail(programId);

    const nextName =
      typeof updateProgramDto.name === 'string'
        ? this.normalizeRequired(updateProgramDto.name, 'nombre del programa')
        : program.name;

    const nextCode =
      typeof updateProgramDto.code === 'string'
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

  async deleteProgram(programId: string): Promise<void> {
    const program = await this.findProgramBaseByIdOrFail(programId);
    await this.programRepository.remove(program);
  }

  async validateProgramIds(programIds: string[]): Promise<void> {
    if (programIds.length === 0) {
      return;
    }

    const uniqueProgramIds = [...new Set(programIds)];

    const programs = await this.programRepository.find({
      where: { id: In(uniqueProgramIds) },
      select: ['id'],
    });

    if (programs.length !== uniqueProgramIds.length) {
      throw new BadRequestException('Uno o más programas no existen');
    }
  }

  async getProgramsByIds(programIds: string[]): Promise<ProgramResponse[]> {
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

  async findProgramBaseByIdOrFail(programId: string): Promise<ProgramEntity> {
    const program = await this.programRepository.findOne({ where: { id: programId } });

    if (!program) {
      throw new NotFoundException('Programa no encontrado');
    }

    return program;
  }

  private async findProgramByIdOrFail(programId: string): Promise<ProgramEntity> {
    const program = await this.programRepository
      .createQueryBuilder('program')
      .leftJoinAndSelect('program.subjects', 'subject')
      .where('program.id = :programId', { programId })
      .orderBy('subject.name', 'ASC')
      .getOne();

    if (!program) {
      throw new NotFoundException('Programa no encontrado');
    }

    return program;
  }

  private async assertProgramDoesNotExist(
    name: string,
    code: string,
    excludeId?: string,
  ): Promise<void> {
    const query = this.programRepository
      .createQueryBuilder('program')
      .where(
        new Brackets((subQuery) => {
          subQuery
            .where('LOWER(program.name) = LOWER(:name)', { name })
            .orWhere('LOWER(program.code) = LOWER(:code)', { code });
        }),
      );

    if (excludeId) {
      query.andWhere('program.id != :excludeId', { excludeId });
    }

    const existingProgram = await query.getOne();

    if (existingProgram) {
      throw new ConflictException('Ya existe un programa con ese nombre o código');
    }
  }

  private toProgramResponse(program: ProgramEntity): ProgramResponse {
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

  private toSubjectResponse(subject: SubjectEntity): ProgramSubjectResponse {
    return {
      id: subject.id,
      name: subject.name,
      code: subject.code,
      description: subject.description,
      isActive: subject.isActive,
      createdByUserId: subject.createdByUserId,
    };
  }

  private normalizeRequired(value: string, fieldLabel: string): string {
    const normalized = value.trim();

    if (normalized.length === 0) {
      throw new BadRequestException(`El ${fieldLabel} es obligatorio`);
    }

    return normalized;
  }

  private normalizeOptional(value?: string): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const normalized = value.trim();
    return normalized.length > 0 ? normalized : null;
  }
}

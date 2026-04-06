import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';

import { PageDto } from '../../common/dto/page.dto';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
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

@Injectable()
export class SubjectsService {
  constructor(
    @InjectRepository(SubjectEntity)
    private readonly subjectRepository: Repository<SubjectEntity>,
    private readonly programsService: ProgramsService,
  ) {}

  async listSubjects(
    pageOptionsDto: SubjectPageOptionsDto,
  ): Promise<PageDto<SubjectListResponse>> {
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

      query.andWhere(
        new Brackets((subQuery) => {
          subQuery
            .where('LOWER(subject.name) LIKE :search', { search })
            .orWhere('LOWER(subject.code) LIKE :search', { search })
            .orWhere('LOWER(subject.description) LIKE :search', { search })
            .orWhere('LOWER(program.name) LIKE :search', { search })
            .orWhere('LOWER(program.code) LIKE :search', { search });
        }),
      );
    }

    query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);

    const [items, itemCount] = await query.getManyAndCount();
    const pageMetaDto = new PageMetaDto({ pageOptionsDto, itemCount });

    return new PageDto(
      items.map((item) => this.toSubjectListResponse(item)),
      pageMetaDto,
    );
  }

  async getSubject(subjectId: string): Promise<SubjectListResponse> {
    const subject = await this.subjectRepository
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.program', 'program')
      .where('subject.id = :subjectId', { subjectId })
      .getOne();

    if (!subject) {
      throw new NotFoundException('Materia no encontrada');
    }

    return this.toSubjectListResponse(subject);
  }

  async createSubject(
    programId: string,
    createSubjectDto: CreateSubjectDto,
    actorUserId: string,
  ): Promise<ProgramSubjectResponse> {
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

  async updateSubject(
    subjectId: string,
    updateSubjectDto: UpdateSubjectDto,
  ): Promise<ProgramSubjectResponse> {
    const subject = await this.subjectRepository.findOne({ where: { id: subjectId } });

    if (!subject) {
      throw new NotFoundException('Materia no encontrada');
    }

    if (typeof updateSubjectDto.name === 'string') {
      subject.name = this.normalizeRequired(updateSubjectDto.name, 'nombre de la materia');
    }

    if (typeof updateSubjectDto.code === 'string') {
      const normalizedCode = this.normalizeRequired(
        updateSubjectDto.code,
        'código de la materia',
      );

      if (normalizedCode !== subject.code) {
        await this.assertSubjectCodeDoesNotExist(
          subject.programId,
          normalizedCode,
          subject.id,
        );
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

  async deleteSubject(subjectId: string): Promise<void> {
    const subject = await this.subjectRepository.findOne({ where: { id: subjectId } });

    if (!subject) {
      throw new NotFoundException('Materia no encontrada');
    }

    await this.subjectRepository.remove(subject);
  }

  private async assertSubjectCodeDoesNotExist(
    programId: string,
    code: string,
    excludeId?: string,
  ): Promise<void> {
    const query = this.subjectRepository
      .createQueryBuilder('subject')
      .where('subject.programId = :programId', { programId })
      .andWhere('LOWER(subject.code) = LOWER(:code)', { code });

    if (excludeId) {
      query.andWhere('subject.id != :excludeId', { excludeId });
    }

    const existingSubject = await query.getOne();

    if (existingSubject) {
      throw new ConflictException('Ya existe una materia con ese código en el programa');
    }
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

  private toSubjectListResponse(subject: SubjectEntity): SubjectListResponse {
    if (!subject.program) {
      throw new NotFoundException('Programa de la materia no encontrado');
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

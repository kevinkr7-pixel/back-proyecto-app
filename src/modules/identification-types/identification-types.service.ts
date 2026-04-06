import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';

import { PageDto } from '../../common/dto/page.dto';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { IdentificationTypePageOptionsDto } from './dto/identification-type-page-options.dto';
import { IdentificationTypeEntity } from './entities/identification-type.entity';
import { IdentificationTypeResponse } from './identification-types.types';

@Injectable()
export class IdentificationTypesService {
  constructor(
    @InjectRepository(IdentificationTypeEntity)
    private readonly identificationTypeRepository: Repository<IdentificationTypeEntity>,
  ) {}

  async list(
    pageOptionsDto: IdentificationTypePageOptionsDto,
  ): Promise<PageDto<IdentificationTypeResponse>> {
    const query = this.identificationTypeRepository
      .createQueryBuilder('identificationType')
      .orderBy('identificationType.name', 'ASC');

    if (typeof pageOptionsDto.isActive === 'boolean') {
      query.andWhere('identificationType.isActive = :isActive', {
        isActive: pageOptionsDto.isActive,
      });
    }

    const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;
      query.andWhere(
        new Brackets((subQuery) => {
          subQuery
            .where('LOWER(identificationType.code) LIKE :search', { search })
            .orWhere('LOWER(identificationType.name) LIKE :search', { search })
            .orWhere('LOWER(identificationType.description) LIKE :search', { search });
        }),
      );
    }

    query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);

    const [rows, itemCount] = await query.getManyAndCount();

    return new PageDto(
      rows.map((row) => this.toIdentificationTypeResponse(row)),
      new PageMetaDto({
        pageOptionsDto,
        itemCount,
      }),
    );
  }

  async existsByCode(code: string): Promise<boolean> {
    const normalized = code.trim().toUpperCase();

    if (!normalized) {
      return false;
    }

    const row = await this.identificationTypeRepository.findOne({
      where: {
        code: normalized,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    return Boolean(row);
  }

  private toIdentificationTypeResponse(
    row: IdentificationTypeEntity,
  ): IdentificationTypeResponse {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      isActive: row.isActive,
    };
  }
}

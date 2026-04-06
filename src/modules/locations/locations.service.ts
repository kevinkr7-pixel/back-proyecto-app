import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';

import { PageDto } from '../../common/dto/page.dto';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { CityPageOptionsDto } from './dto/city-page-options.dto';
import { DepartmentPageOptionsDto } from './dto/department-page-options.dto';
import { CityEntity } from './entities/city.entity';
import { DepartmentEntity } from './entities/department.entity';
import { CityResponse, DepartmentResponse } from './locations.types';

@Injectable()
export class LocationsService {
  constructor(
    @InjectRepository(DepartmentEntity)
    private readonly departmentRepository: Repository<DepartmentEntity>,
    @InjectRepository(CityEntity)
    private readonly cityRepository: Repository<CityEntity>,
  ) {}

  async listDepartments(
    pageOptionsDto: DepartmentPageOptionsDto,
  ): Promise<PageDto<DepartmentResponse>> {
    const query = this.departmentRepository
      .createQueryBuilder('department')
      .orderBy('department.name', 'ASC');

    const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;

      query.andWhere(
        new Brackets((subQuery) => {
          subQuery
            .where('LOWER(department.name) LIKE :search', { search })
            .orWhere('LOWER(department.code) LIKE :search', { search });
        }),
      );
    }

    query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);

    const [rows, itemCount] = await query.getManyAndCount();

    return new PageDto(
      rows.map((row) => this.toDepartmentResponse(row)),
      new PageMetaDto({ pageOptionsDto, itemCount }),
    );
  }

  async listCities(pageOptionsDto: CityPageOptionsDto): Promise<PageDto<CityResponse>> {
    const query = this.cityRepository
      .createQueryBuilder('city')
      .leftJoinAndSelect('city.department', 'department')
      .where('city.deletedAt IS NULL')
      .andWhere('city.status = :cityStatus', { cityStatus: true })
      .orderBy('department.name', 'ASC')
      .addOrderBy('city.name', 'ASC');

    if (pageOptionsDto.departmentId) {
      query.andWhere('city.departmentId = :departmentId', {
        departmentId: pageOptionsDto.departmentId,
      });
    }

    const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const search = `%${normalizedSearch}%`;

      query.andWhere(
        new Brackets((subQuery) => {
          subQuery
            .where('LOWER(city.name) LIKE :search', { search })
            .orWhere('LOWER(city.code) LIKE :search', { search })
            .orWhere('LOWER(department.name) LIKE :search', { search });
        }),
      );
    }

    query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);

    const [rows, itemCount] = await query.getManyAndCount();

    return new PageDto(
      rows.map((row) => this.toCityResponse(row)),
      new PageMetaDto({ pageOptionsDto, itemCount }),
    );
  }

  private toDepartmentResponse(row: DepartmentEntity): DepartmentResponse {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
    };
  }

  private toCityResponse(row: CityEntity): CityResponse {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      status: row.status,
      departmentId: row.departmentId,
      department: this.toDepartmentResponse(row.department),
    };
  }
}

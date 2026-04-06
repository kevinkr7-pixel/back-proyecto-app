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
exports.LocationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const page_dto_1 = require("../../common/dto/page.dto");
const page_meta_dto_1 = require("../../common/dto/page-meta.dto");
const city_entity_1 = require("./entities/city.entity");
const department_entity_1 = require("./entities/department.entity");
let LocationsService = class LocationsService {
    departmentRepository;
    cityRepository;
    constructor(departmentRepository, cityRepository) {
        this.departmentRepository = departmentRepository;
        this.cityRepository = cityRepository;
    }
    async listDepartments(pageOptionsDto) {
        const query = this.departmentRepository
            .createQueryBuilder('department')
            .orderBy('department.name', 'ASC');
        const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();
        if (normalizedSearch) {
            const search = `%${normalizedSearch}%`;
            query.andWhere(new typeorm_2.Brackets((subQuery) => {
                subQuery
                    .where('LOWER(department.name) LIKE :search', { search })
                    .orWhere('LOWER(department.code) LIKE :search', { search });
            }));
        }
        query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);
        const [rows, itemCount] = await query.getManyAndCount();
        return new page_dto_1.PageDto(rows.map((row) => this.toDepartmentResponse(row)), new page_meta_dto_1.PageMetaDto({ pageOptionsDto, itemCount }));
    }
    async listCities(pageOptionsDto) {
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
            query.andWhere(new typeorm_2.Brackets((subQuery) => {
                subQuery
                    .where('LOWER(city.name) LIKE :search', { search })
                    .orWhere('LOWER(city.code) LIKE :search', { search })
                    .orWhere('LOWER(department.name) LIKE :search', { search });
            }));
        }
        query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);
        const [rows, itemCount] = await query.getManyAndCount();
        return new page_dto_1.PageDto(rows.map((row) => this.toCityResponse(row)), new page_meta_dto_1.PageMetaDto({ pageOptionsDto, itemCount }));
    }
    toDepartmentResponse(row) {
        return {
            id: row.id,
            code: row.code,
            name: row.name,
        };
    }
    toCityResponse(row) {
        return {
            id: row.id,
            code: row.code,
            name: row.name,
            status: row.status,
            departmentId: row.departmentId,
            department: this.toDepartmentResponse(row.department),
        };
    }
};
exports.LocationsService = LocationsService;
exports.LocationsService = LocationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(department_entity_1.DepartmentEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(city_entity_1.CityEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], LocationsService);
//# sourceMappingURL=locations.service.js.map
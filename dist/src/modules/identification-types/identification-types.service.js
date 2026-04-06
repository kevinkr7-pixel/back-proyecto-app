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
exports.IdentificationTypesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const page_dto_1 = require("../../common/dto/page.dto");
const page_meta_dto_1 = require("../../common/dto/page-meta.dto");
const identification_type_entity_1 = require("./entities/identification-type.entity");
let IdentificationTypesService = class IdentificationTypesService {
    identificationTypeRepository;
    constructor(identificationTypeRepository) {
        this.identificationTypeRepository = identificationTypeRepository;
    }
    async list(pageOptionsDto) {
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
            query.andWhere(new typeorm_2.Brackets((subQuery) => {
                subQuery
                    .where('LOWER(identificationType.code) LIKE :search', { search })
                    .orWhere('LOWER(identificationType.name) LIKE :search', { search })
                    .orWhere('LOWER(identificationType.description) LIKE :search', { search });
            }));
        }
        query.skip(pageOptionsDto.skip).take(pageOptionsDto.take);
        const [rows, itemCount] = await query.getManyAndCount();
        return new page_dto_1.PageDto(rows.map((row) => this.toIdentificationTypeResponse(row)), new page_meta_dto_1.PageMetaDto({
            pageOptionsDto,
            itemCount,
        }));
    }
    async existsByCode(code) {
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
    toIdentificationTypeResponse(row) {
        return {
            id: row.id,
            code: row.code,
            name: row.name,
            description: row.description,
            isActive: row.isActive,
        };
    }
};
exports.IdentificationTypesService = IdentificationTypesService;
exports.IdentificationTypesService = IdentificationTypesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(identification_type_entity_1.IdentificationTypeEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], IdentificationTypesService);
//# sourceMappingURL=identification-types.service.js.map
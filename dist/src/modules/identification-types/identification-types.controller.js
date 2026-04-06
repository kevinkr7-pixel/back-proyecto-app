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
exports.IdentificationTypesController = void 0;
const common_1 = require("@nestjs/common");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const role_enum_1 = require("../role/role.enum");
const identification_type_page_options_dto_1 = require("./dto/identification-type-page-options.dto");
const identification_types_service_1 = require("./identification-types.service");
let IdentificationTypesController = class IdentificationTypesController {
    identificationTypesService;
    constructor(identificationTypesService) {
        this.identificationTypesService = identificationTypesService;
    }
    list(pageOptionsDto) {
        return this.identificationTypesService.list(pageOptionsDto);
    }
};
exports.IdentificationTypesController = IdentificationTypesController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR, role_enum_1.RoleName.INSTRUCTOR, role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [identification_type_page_options_dto_1.IdentificationTypePageOptionsDto]),
    __metadata("design:returntype", Promise)
], IdentificationTypesController.prototype, "list", null);
exports.IdentificationTypesController = IdentificationTypesController = __decorate([
    (0, common_1.Controller)('identification-types'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [identification_types_service_1.IdentificationTypesService])
], IdentificationTypesController);
//# sourceMappingURL=identification-types.controller.js.map
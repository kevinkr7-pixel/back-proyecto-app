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
exports.LocationsController = void 0;
const common_1 = require("@nestjs/common");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const role_enum_1 = require("../role/role.enum");
const city_page_options_dto_1 = require("./dto/city-page-options.dto");
const department_page_options_dto_1 = require("./dto/department-page-options.dto");
const locations_service_1 = require("./locations.service");
let LocationsController = class LocationsController {
    locationsService;
    constructor(locationsService) {
        this.locationsService = locationsService;
    }
    listDepartments(pageOptionsDto) {
        return this.locationsService.listDepartments(pageOptionsDto);
    }
    listCities(pageOptionsDto) {
        return this.locationsService.listCities(pageOptionsDto);
    }
};
exports.LocationsController = LocationsController;
__decorate([
    (0, common_1.Get)('departments'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR, role_enum_1.RoleName.INSTRUCTOR, role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [department_page_options_dto_1.DepartmentPageOptionsDto]),
    __metadata("design:returntype", Promise)
], LocationsController.prototype, "listDepartments", null);
__decorate([
    (0, common_1.Get)('cities'),
    (0, roles_decorator_1.Roles)(role_enum_1.RoleName.ADMINISTRADOR, role_enum_1.RoleName.INSTRUCTOR, role_enum_1.RoleName.ESTUDIANTE),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [city_page_options_dto_1.CityPageOptionsDto]),
    __metadata("design:returntype", Promise)
], LocationsController.prototype, "listCities", null);
exports.LocationsController = LocationsController = __decorate([
    (0, common_1.Controller)('locations'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [locations_service_1.LocationsService])
], LocationsController);
//# sourceMappingURL=locations.controller.js.map
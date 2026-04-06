"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcryptjs"));
const crypto_1 = require("crypto");
const mail_service_1 = require("../mail/mail.service");
const role_enum_1 = require("../role/role.enum");
const user_service_1 = require("../user/user.service");
const RESEND_CONFIRMATION_COOLDOWN_MS = 60_000;
let AuthService = AuthService_1 = class AuthService {
    userService;
    jwtService;
    configService;
    mailService;
    logger = new common_1.Logger(AuthService_1.name);
    constructor(userService, jwtService, configService, mailService) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.mailService = mailService;
    }
    async register(registerDto) {
        const roleName = this.getRoleForPublicRegister(registerDto.roleName);
        const user = await this.userService.create({
            ...registerDto,
            roleName,
        }, {
            emailVerified: false,
        });
        try {
            const confirmationToken = this.generateEmailConfirmationToken();
            await this.userService.setEmailConfirmationToken(user.id, confirmationToken);
            await this.sendEmailConfirmation(user.email, user.firstName, confirmationToken);
        }
        catch (error) {
            await this.userService.deleteById(user.id);
            throw this.mapMailDeliveryError(error);
        }
        return {
            message: 'Registro exitoso. Revisa tu correo para confirmar la cuenta.',
            email: user.email,
            requiresEmailConfirmation: true,
        };
    }
    async confirmEmail(token) {
        const user = await this.userService.findByEmailConfirmationToken(token);
        if (!user) {
            throw new common_1.BadRequestException('Token de confirmación inválido');
        }
        if (user.emailVerified) {
            return {
                message: 'El correo ya estaba confirmado.',
                email: user.email,
            };
        }
        await this.userService.markEmailAsVerified(user);
        await this.mailService.sendEmailConfirmed(user.email, user.firstName);
        return {
            message: 'Correo confirmado correctamente.',
            email: user.email,
        };
    }
    async resendConfirmation(email) {
        const user = await this.userService.findByEmail(email);
        if (!user) {
            return {
                message: 'Si el correo existe en la plataforma, recibirás un nuevo mensaje de confirmación.',
                email,
            };
        }
        if (user.emailVerified) {
            return {
                message: 'Tu correo ya está confirmado.',
                email: user.email,
            };
        }
        if (user.emailConfirmationSentAt &&
            Date.now() - user.emailConfirmationSentAt.getTime() <
                RESEND_CONFIRMATION_COOLDOWN_MS) {
            throw new common_1.BadRequestException('Debes esperar al menos 1 minuto para reenviar el correo.');
        }
        const confirmationToken = this.generateEmailConfirmationToken();
        const publicUser = await this.userService.setEmailConfirmationToken(user.id, confirmationToken);
        try {
            await this.sendEmailConfirmation(publicUser.email, publicUser.firstName, confirmationToken);
        }
        catch (error) {
            throw this.mapMailDeliveryError(error);
        }
        return {
            message: 'Correo de confirmación reenviado.',
            email: publicUser.email,
        };
    }
    async login(loginDto) {
        const user = await this.userService.findByEmailWithPassword(loginDto.email);
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('Credenciales inválidas');
        }
        const isValidPassword = await bcrypt.compare(loginDto.password, user.password);
        if (!isValidPassword) {
            throw new common_1.UnauthorizedException('Credenciales inválidas');
        }
        if (!user.emailVerified) {
            throw new common_1.UnauthorizedException('Debes confirmar tu correo antes de iniciar sesión.');
        }
        const publicUser = this.userService.toPublicUser(user);
        return {
            token: this.generateToken(publicUser.id, publicUser.email, publicUser.role.name),
            user: publicUser,
        };
    }
    async me(user) {
        const fullUser = await this.userService.findById(user.id);
        if (!fullUser) {
            throw new common_1.BadRequestException('Usuario no encontrado');
        }
        return this.userService.toPublicUser(fullUser);
    }
    generateToken(id, email, role) {
        return this.jwtService.sign({
            sub: id,
            email,
            role,
        });
    }
    generateEmailConfirmationToken() {
        return (0, crypto_1.randomBytes)(32).toString('hex');
    }
    async sendEmailConfirmation(email, firstName, token) {
        const frontUrl = this.configService.get('FRONT_URL', 'http://localhost:5173');
        const normalizedFrontUrl = frontUrl.endsWith('/')
            ? frontUrl.slice(0, -1)
            : frontUrl;
        await this.mailService.sendEmailConfirmation(email, firstName, `${normalizedFrontUrl}/verify-email/${token}`);
    }
    getRoleForPublicRegister(roleName) {
        if (!roleName) {
            return role_enum_1.RoleName.ESTUDIANTE;
        }
        if (roleName === role_enum_1.RoleName.ADMINISTRADOR) {
            return role_enum_1.RoleName.ESTUDIANTE;
        }
        return roleName;
    }
    mapMailDeliveryError(error) {
        const lowerErrorText = this.extractMailErrorText(error).toLowerCase();
        const isUnauthorizedIpError = lowerErrorText.includes('unrecognised ip') ||
            lowerErrorText.includes('authorised_ips') ||
            lowerErrorText.includes('authorized_ips') ||
            (this.extractMailErrorStatus(error) === 401 &&
                lowerErrorText.includes('unauthorized'));
        if (isUnauthorizedIpError) {
            return new common_1.ServiceUnavailableException('Brevo rechazó el envío de correo por IP no autorizada. Debes autorizar la IP actual en Brevo (Security > Authorised IPs) y reintentar.');
        }
        const message = this.extractMailErrorText(error);
        this.logger.error(`Fallo al enviar correo de confirmación: ${message}`);
        return new common_1.ServiceUnavailableException('No fue posible enviar el correo de confirmación. Verifica la configuración del proveedor de correo e inténtalo de nuevo.');
    }
    extractMailErrorStatus(error) {
        if (!error || typeof error !== 'object') {
            return null;
        }
        if ('status' in error &&
            typeof error.status === 'number') {
            return error.status;
        }
        const response = error.response;
        if (response &&
            typeof response === 'object' &&
            'status' in response &&
            typeof response.status === 'number') {
            return response.status;
        }
        return null;
    }
    extractMailErrorText(error) {
        if (!error || typeof error !== 'object') {
            return 'Error desconocido';
        }
        const response = error.response;
        if (response &&
            typeof response === 'object' &&
            'text' in response &&
            typeof response.text === 'string') {
            return response.text;
        }
        if ('message' in error &&
            typeof error.message === 'string') {
            return error.message;
        }
        return 'Error desconocido';
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_service_1.UserService,
        jwt_1.JwtService,
        config_1.ConfigService,
        mail_service_1.MailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
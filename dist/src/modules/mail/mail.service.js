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
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer_1 = require("nodemailer");
const SibApiV3Sdk = __importStar(require("sib-api-v3-sdk"));
const mail_template_service_1 = require("./mail-template.service");
let MailService = MailService_1 = class MailService {
    configService;
    mailTemplateService;
    logger = new common_1.Logger(MailService_1.name);
    transporter;
    brevoApi;
    from;
    provider;
    configuredWithSmtp;
    constructor(configService, mailTemplateService) {
        this.configService = configService;
        this.mailTemplateService = mailTemplateService;
        const brevoApiKey = this.configService
            .get('EMAIL_API_KEY', '')
            .trim();
        const host = this.configService.get('MAIL_HOST', '');
        const port = Number(this.configService.get('MAIL_PORT', '587'));
        const secure = this.configService.get('MAIL_SECURE', 'false') === 'true';
        const user = this.configService.get('MAIL_USER', '');
        const password = this.configService.get('MAIL_PASSWORD', '');
        const ignoreTLS = this.configService.get('MAIL_IGNORE_TLS', 'false') === 'true';
        this.from = this.configService.get('MAIL_FROM', 'Plataforma SENA <noreply@sena.local>');
        if (brevoApiKey) {
            const apiClient = SibApiV3Sdk.ApiClient.instance;
            const apiKey = apiClient.authentications['api-key'];
            apiKey.apiKey = brevoApiKey;
            const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();
            this.provider = 'brevo';
            this.brevoApi = apiInstance;
            this.transporter = null;
            this.configuredWithSmtp = false;
            this.logger.log('Servicio de correo configurado con Brevo API.');
            return;
        }
        this.configuredWithSmtp = Boolean(host && host.trim().length > 0);
        this.brevoApi = null;
        if (!host) {
            this.provider = 'json';
            this.transporter = (0, nodemailer_1.createTransport)({
                jsonTransport: true,
            });
            this.logger.warn('MAIL_HOST no está configurado. Se usa jsonTransport y no se enviarán correos reales.');
            return;
        }
        const transportOptions = {
            host,
            port,
            secure,
            ignoreTLS,
            auth: user
                ? {
                    user,
                    pass: password,
                }
                : undefined,
        };
        this.provider = 'smtp';
        this.transporter = (0, nodemailer_1.createTransport)(transportOptions);
    }
    async onModuleInit() {
        if (this.provider === 'brevo') {
            this.logger.log('Brevo API lista para envío real de correos.');
            return;
        }
        if (!this.configuredWithSmtp) {
            return;
        }
        try {
            await this.transporter?.verify();
            this.logger.log('SMTP configurado correctamente para envío real de correos.');
        }
        catch (error) {
            const details = error instanceof Error
                ? `${error.message}\n${error.stack ?? ''}`
                : String(error);
            this.logger.error(`No fue posible validar la conexión SMTP. ${details}`);
        }
    }
    async sendEmailConfirmation(email, firstName, confirmationLink) {
        await this.sendTransactionalEmail({
            to: email,
            subject: 'Confirma tu correo - Plataforma SENA',
            templateName: 'confirm-email',
            context: {
                firstName,
                confirmation_link: confirmationLink,
            },
        });
    }
    async sendEmailConfirmed(email, firstName) {
        await this.sendTransactionalEmail({
            to: email,
            subject: 'Correo confirmado - Plataforma SENA',
            templateName: 'confirmed-email',
            context: {
                firstName,
            },
        });
    }
    async sendNewActivityNotificationEmail(data) {
        const dueDateText = data.dueDate
            ? data.dueDate.toLocaleString('es-CO', {
                year: 'numeric',
                month: 'short',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
                timeZone: 'America/Bogota',
            })
            : null;
        await this.sendTransactionalEmail({
            to: data.email,
            subject: `Nueva actividad en ${data.subjectCode} - ${data.subjectName}`,
            templateName: 'activity-created',
            context: {
                firstName: data.firstName,
                instructorName: data.instructorName,
                activityTitle: data.activityTitle,
                activityDescription: data.activityDescription,
                subjectCode: data.subjectCode,
                subjectName: data.subjectName,
                programCode: data.programCode,
                programName: data.programName,
                dueDate: dueDateText,
            },
        });
    }
    async sendActivityGradedNotificationEmail(data) {
        await this.sendTransactionalEmail({
            to: data.email,
            subject: data.isUpdated
                ? `Calificación actualizada: ${data.activityTitle}`
                : `Actividad calificada: ${data.activityTitle}`,
            templateName: 'activity-graded',
            context: {
                firstName: data.firstName,
                activityTitle: data.activityTitle,
                subjectCode: data.subjectCode,
                subjectName: data.subjectName,
                programCode: data.programCode,
                programName: data.programName,
                percentage: data.percentage,
                score: data.score,
                observations: data.observations,
                isUpdated: data.isUpdated,
            },
        });
    }
    async sendTransactionalEmail(data) {
        const html = this.mailTemplateService.generateEmailContent(data.templateName, data.context);
        if (this.provider === 'brevo') {
            if (!this.brevoApi) {
                throw new Error('Brevo API no está inicializada.');
            }
            const sender = this.parseSender(this.from);
            const toName = String(data.context.firstName ?? data.to);
            try {
                await this.brevoApi.sendTransacEmail({
                    sender,
                    to: [
                        {
                            email: data.to,
                            name: toName,
                        },
                    ],
                    subject: data.subject,
                    htmlContent: html,
                });
            }
            catch (error) {
                const safeMessage = this.extractBrevoSafeErrorMessage(error);
                this.logger.error(`Error enviando correo vía Brevo: ${safeMessage}`);
                throw new Error(safeMessage);
            }
            this.logger.log(`Correo enviado vía Brevo a ${data.to}.`);
            return;
        }
        if (!this.transporter) {
            throw new Error('Transportador SMTP no inicializado.');
        }
        const info = await this.transporter.sendMail({
            from: this.from,
            to: data.to,
            subject: data.subject,
            html,
        });
        if (this.configuredWithSmtp) {
            this.logger.log(`Correo enviado a ${data.to}. id=${info.messageId}`);
            return;
        }
        this.logger.log(`Correo de prueba generado para ${data.to}. Configura SMTP para envío real.`);
    }
    parseSender(rawFrom) {
        const match = rawFrom.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
        if (match) {
            const name = match[1].trim();
            const email = match[2].trim();
            return {
                email,
                name: name.length > 0 ? name : undefined,
            };
        }
        return {
            email: rawFrom.trim(),
        };
    }
    extractBrevoSafeErrorMessage(error) {
        const status = this.extractBrevoStatus(error);
        const responseText = this.extractBrevoResponseText(error);
        if (responseText) {
            try {
                const parsed = JSON.parse(responseText);
                const message = typeof parsed.message === 'string'
                    ? parsed.message
                    : responseText.trim();
                const code = typeof parsed.code === 'string' ? ` (${parsed.code})` : '';
                return `${message}${code}`;
            }
            catch {
                return responseText.trim();
            }
        }
        if (error instanceof Error && error.message.trim().length > 0) {
            return error.message.trim();
        }
        if (status) {
            return `Brevo respondió con estado ${status}.`;
        }
        return 'No fue posible enviar el correo con Brevo.';
    }
    extractBrevoStatus(error) {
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
    extractBrevoResponseText(error) {
        if (!error || typeof error !== 'object') {
            return null;
        }
        const response = error.response;
        if (response &&
            typeof response === 'object' &&
            'text' in response &&
            typeof response.text === 'string') {
            return response.text;
        }
        return null;
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        mail_template_service_1.MailTemplateService])
], MailService);
//# sourceMappingURL=mail.service.js.map
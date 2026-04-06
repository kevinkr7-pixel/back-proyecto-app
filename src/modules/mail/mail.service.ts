import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type TransportOptions, type Transporter } from 'nodemailer';
import * as SibApiV3Sdk from 'sib-api-v3-sdk';

import { MailTemplateService } from './mail-template.service';

interface SendEmailData {
  to: string;
  subject: string;
  templateName:
    | 'confirm-email'
    | 'confirmed-email'
    | 'activity-created'
    | 'activity-graded';
  context: Record<string, unknown>;
}

type MailProvider = 'brevo' | 'smtp' | 'json';

interface NewActivityNotificationEmailData {
  email: string;
  firstName: string;
  instructorName: string;
  activityTitle: string;
  activityDescription: string | null;
  subjectCode: string;
  subjectName: string;
  programCode: string;
  programName: string;
  dueDate: Date | null;
}

interface ActivityGradedNotificationEmailData {
  email: string;
  firstName: string;
  activityTitle: string;
  subjectCode: string;
  subjectName: string;
  programCode: string;
  programName: string;
  percentage: number;
  score: number;
  observations: string | null;
  isUpdated: boolean;
}

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  private readonly brevoApi: SibApiV3Sdk.TransactionalEmailsApi | null;
  private readonly from: string;
  private readonly provider: MailProvider;
  private readonly configuredWithSmtp: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly mailTemplateService: MailTemplateService,
  ) {
    const brevoApiKey = this.configService
      .get<string>('EMAIL_API_KEY', '')
      .trim();
    const host = this.configService.get<string>('MAIL_HOST', '');
    const port = Number(this.configService.get<string>('MAIL_PORT', '587'));
    const secure = this.configService.get<string>('MAIL_SECURE', 'false') === 'true';
    const user = this.configService.get<string>('MAIL_USER', '');
    const password = this.configService.get<string>('MAIL_PASSWORD', '');
    const ignoreTLS =
      this.configService.get<string>('MAIL_IGNORE_TLS', 'false') === 'true';

    this.from = this.configService.get<string>(
      'MAIL_FROM',
      'Plataforma SENA <noreply@sena.local>',
    );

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
      this.transporter = createTransport({
        jsonTransport: true,
      });
      this.logger.warn(
        'MAIL_HOST no está configurado. Se usa jsonTransport y no se enviarán correos reales.',
      );
      return;
    }

    const transportOptions: TransportOptions = {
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
    this.transporter = createTransport(transportOptions);
  }

  async onModuleInit(): Promise<void> {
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
    } catch (error) {
      const details =
        error instanceof Error
          ? `${error.message}\n${error.stack ?? ''}`
          : String(error);
      this.logger.error(`No fue posible validar la conexión SMTP. ${details}`);
    }
  }

  async sendEmailConfirmation(
    email: string,
    firstName: string,
    confirmationLink: string,
  ): Promise<void> {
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

  async sendEmailConfirmed(email: string, firstName: string): Promise<void> {
    await this.sendTransactionalEmail({
      to: email,
      subject: 'Correo confirmado - Plataforma SENA',
      templateName: 'confirmed-email',
      context: {
        firstName,
      },
    });
  }

  async sendNewActivityNotificationEmail(
    data: NewActivityNotificationEmailData,
  ): Promise<void> {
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

  async sendActivityGradedNotificationEmail(
    data: ActivityGradedNotificationEmailData,
  ): Promise<void> {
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

  private async sendTransactionalEmail(data: SendEmailData): Promise<void> {
    const html = this.mailTemplateService.generateEmailContent(
      data.templateName,
      data.context,
    );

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
      } catch (error) {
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

    this.logger.log(
      `Correo de prueba generado para ${data.to}. Configura SMTP para envío real.`,
    );
  }

  private parseSender(rawFrom: string): { email: string; name?: string } {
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

  private extractBrevoSafeErrorMessage(error: unknown): string {
    const status = this.extractBrevoStatus(error);
    const responseText = this.extractBrevoResponseText(error);

    if (responseText) {
      try {
        const parsed = JSON.parse(responseText) as {
          message?: unknown;
          code?: unknown;
        };
        const message =
          typeof parsed.message === 'string'
            ? parsed.message
            : responseText.trim();
        const code =
          typeof parsed.code === 'string' ? ` (${parsed.code})` : '';
        return `${message}${code}`;
      } catch {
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

  private extractBrevoStatus(error: unknown): number | null {
    if (!error || typeof error !== 'object') {
      return null;
    }

    if (
      'status' in error &&
      typeof (error as { status?: unknown }).status === 'number'
    ) {
      return (error as { status: number }).status;
    }

    const response = (error as { response?: unknown }).response;
    if (
      response &&
      typeof response === 'object' &&
      'status' in response &&
      typeof (response as { status?: unknown }).status === 'number'
    ) {
      return (response as { status: number }).status;
    }

    return null;
  }

  private extractBrevoResponseText(error: unknown): string | null {
    if (!error || typeof error !== 'object') {
      return null;
    }

    const response = (error as { response?: unknown }).response;
    if (
      response &&
      typeof response === 'object' &&
      'text' in response &&
      typeof (response as { text?: unknown }).text === 'string'
    ) {
      return (response as { text: string }).text;
    }

    return null;
  }
}

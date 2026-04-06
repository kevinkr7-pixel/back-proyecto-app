import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailTemplateService } from './mail-template.service';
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
export declare class MailService implements OnModuleInit {
    private readonly configService;
    private readonly mailTemplateService;
    private readonly logger;
    private readonly transporter;
    private readonly brevoApi;
    private readonly from;
    private readonly provider;
    private readonly configuredWithSmtp;
    constructor(configService: ConfigService, mailTemplateService: MailTemplateService);
    onModuleInit(): Promise<void>;
    sendEmailConfirmation(email: string, firstName: string, confirmationLink: string): Promise<void>;
    sendEmailConfirmed(email: string, firstName: string): Promise<void>;
    sendNewActivityNotificationEmail(data: NewActivityNotificationEmailData): Promise<void>;
    sendActivityGradedNotificationEmail(data: ActivityGradedNotificationEmailData): Promise<void>;
    private sendTransactionalEmail;
    private parseSender;
    private extractBrevoSafeErrorMessage;
    private extractBrevoStatus;
    private extractBrevoResponseText;
}
export {};

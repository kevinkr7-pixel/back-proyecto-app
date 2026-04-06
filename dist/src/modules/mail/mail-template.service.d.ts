type TemplateContext = Record<string, unknown>;
export declare class MailTemplateService {
    generateEmailContent(templateName: string, context: TemplateContext): string;
}
export {};

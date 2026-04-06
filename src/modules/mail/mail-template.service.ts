import { Injectable } from '@nestjs/common';
import { readFileSync } from 'fs';
import Handlebars from 'handlebars';
import { join } from 'path';

type TemplateContext = Record<string, unknown>;

@Injectable()
export class MailTemplateService {
  generateEmailContent(templateName: string, context: TemplateContext): string {
    const templatePath = join(__dirname, 'templates', `${templateName}.hbs`);
    const source = readFileSync(templatePath, 'utf8');
    const template = Handlebars.compile(source);

    return template(context);
  }
}
